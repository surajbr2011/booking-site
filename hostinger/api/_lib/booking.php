<?php
declare(strict_types=1);

const MAX_NIGHTS = 30;

/**
 * Room data: name from the database, rate/units/guests/open from config.php ('rooms').
 * With $lock the room row is locked (FOR UPDATE) so two guests can't take the last unit.
 */
function get_room(int $id, bool $lock = false): ?array {
    $row = q('SELECT id, name FROM rooms WHERE id = ?' . ($lock ? ' FOR UPDATE' : ''), [$id])->fetch();
    if (!$row) return null;
    $c = (cfg('rooms', [])[$id] ?? []);
    return [
        'id' => (int) $row['id'],
        'name' => $row['name'],
        'rate_per_night' => (float) ($c['rate'] ?? 0),
        'units' => (int) ($c['units'] ?? 1),
        'max_guests' => (int) ($c['max_guests'] ?? 3),
        'active' => (bool) ($c['open'] ?? true),
    ];
}

/** Validate dates/guests and price a stay. Does not check availability. */
function build_quote(array $in): array {
    $roomId = int_in($in, 'room_id', 1, 1000000);
    $checkIn = date_in($in, 'check_in');
    $checkOut = date_in($in, 'check_out');
    $adults = int_in($in, 'adults', 1, 20, 2);
    $children = int_in($in, 'children', 0, 20, 0);

    $today = new DateTimeImmutable('today');
    if ($checkIn < $today) fail('Check-in date cannot be in the past');
    if ($checkIn > $today->modify('+18 months')) fail('Bookings open up to 18 months ahead');
    $nights = (int) $checkIn->diff($checkOut)->format('%r%a');
    if ($nights < 1) fail('Check-out must be after check-in');
    if ($nights > MAX_NIGHTS) fail('For stays longer than ' . MAX_NIGHTS . ' nights please contact us');

    $room = get_room($roomId);
    if (!$room || !$room['active']) fail('This room is not available for booking', 404);
    if ($adults + $children > (int) $room['max_guests']) {
        fail('This room fits up to ' . $room['max_guests'] . ' guests');
    }
    $rate = (float) $room['rate_per_night'];
    if ($rate <= 0) fail('Online booking for this room is not open yet. Please contact the resort.', 409);

    $subtotal = round($rate * $nights, 2);
    $tax = round($subtotal * ((float) cfg('tax_percent', 0)) / 100, 2);
    return [
        'room' => $room,
        'room_id' => (int) $room['id'],
        'room_name' => $room['name'],
        'check_in' => $checkIn->format('Y-m-d'),
        'check_out' => $checkOut->format('Y-m-d'),
        'nights' => $nights,
        'adults' => $adults,
        'children' => $children,
        'rate_per_night' => $rate,
        'subtotal' => $subtotal,
        'tax_percent' => (float) cfg('tax_percent', 0),
        'tax' => $tax,
        'total' => round($subtotal + $tax, 2),
        'currency' => 'INR',
    ];
}

/** Units already taken for the date range (confirmed + live holds). */
function units_taken(int $roomId, string $checkIn, string $checkOut, ?int $excludeId = null, bool $lock = false): int {
    $sql = "SELECT COUNT(*) FROM bookings
            WHERE room_id = ? AND check_in < ? AND check_out > ?
              AND (status = 'confirmed' OR (status = 'pending' AND hold_expires_at > NOW()))";
    $params = [$roomId, $checkOut, $checkIn];
    if ($excludeId) { $sql .= ' AND id <> ?'; $params[] = $excludeId; }
    if ($lock) $sql .= ' FOR UPDATE';
    return (int) q($sql, $params)->fetchColumn();
}

function is_available(array $room, string $checkIn, string $checkOut, ?int $excludeId = null, bool $lock = false): bool {
    return units_taken((int) $room['id'], $checkIn, $checkOut, $excludeId, $lock) < (int) $room['units'];
}

function expire_stale_holds(): void {
    q("UPDATE bookings SET status = 'expired'
       WHERE status = 'pending' AND payment_status = 'unpaid' AND hold_expires_at < (NOW() - INTERVAL 1 DAY)");
}

function new_reference(): string {
    for ($i = 0; $i < 5; $i++) {
        $ref = 'EXO-' . strtoupper(bin2hex(random_bytes(4)));
        if (!q('SELECT 1 FROM bookings WHERE reference = ?', [$ref])->fetchColumn()) return $ref;
    }
    throw new RuntimeException('Could not generate booking reference');
}

/** Shape a booking row for the browser (no internal ids beyond what's useful). */
function public_booking(array $b): array {
    return [
        'reference' => $b['reference'],
        'room_id' => (int) $b['room_id'],
        'room_name' => $b['room_name'] ?? null,
        'check_in' => $b['check_in'],
        'check_out' => $b['check_out'],
        'nights' => (int) $b['nights'],
        'adults' => (int) $b['adults'],
        'children' => (int) $b['children'],
        'guest_name' => $b['guest_name'],
        'guest_email' => $b['guest_email'],
        'guest_phone' => $b['guest_phone'],
        'special_requests' => $b['special_requests'],
        'rate_per_night' => (float) $b['rate_per_night'],
        'subtotal' => (float) $b['subtotal'],
        'tax' => (float) $b['tax'],
        'total' => (float) $b['total'],
        'currency' => $b['currency'],
        'status' => $b['status'],
        'payment_status' => $b['payment_status'],
        'paid_at' => $b['paid_at'],
        'created_at' => $b['created_at'],
    ];
}

function booking_by(string $col, $val, bool $lock = false): ?array {
    if (!in_array($col, ['id', 'reference', 'razorpay_order_id'], true)) throw new InvalidArgumentException('bad column');
    $sql = "SELECT b.*, r.name AS room_name FROM bookings b JOIN rooms r ON r.id = b.room_id WHERE b.$col = ?";
    if ($lock) $sql .= ' FOR UPDATE';
    $row = q($sql, [$val])->fetch();
    return $row ?: null;
}

/* ---------- Razorpay ---------- */

function razorpay_request(string $method, string $path, ?array $payload = null): array {
    $ch = curl_init(rtrim((string) cfg('razorpay_api_base', 'https://api.razorpay.com/v1'), '/') . $path);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CUSTOMREQUEST => $method,
        CURLOPT_USERPWD => cfg('razorpay_key_id') . ':' . cfg('razorpay_key_secret'),
        CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
        CURLOPT_TIMEOUT => 20,
    ]);
    if ($payload !== null) curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
    $res = curl_exec($ch);
    $code = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $err = curl_error($ch);
    curl_close($ch);
    if ($res === false) throw new RuntimeException('Razorpay unreachable: ' . $err);
    $data = json_decode($res, true) ?: [];
    if ($code >= 400) {
        throw new RuntimeException('Razorpay error ' . $code . ': ' . ($data['error']['description'] ?? $res));
    }
    return $data;
}

function razorpay_create_order(int $amountPaise, string $receipt, array $notes): array {
    return razorpay_request('POST', '/orders', [
        'amount' => $amountPaise,
        'currency' => 'INR',
        'receipt' => $receipt,
        'notes' => $notes,
    ]);
}

function razorpay_verify_signature(string $orderId, string $paymentId, string $signature): bool {
    $expected = hash_hmac('sha256', $orderId . '|' . $paymentId, (string) cfg('razorpay_key_secret'));
    return hash_equals($expected, $signature);
}

/**
 * Mark a booking paid. Runs inside a transaction with the booking row locked.
 * Returns the updated booking. Idempotent: a second call for the same payment is a no-op.
 */
function mark_paid(string $orderId, string $paymentId, int $amountPaise = -1): ?array {
    $pdo = db();
    $pdo->beginTransaction();
    try {
        $b = booking_by('razorpay_order_id', $orderId, true);
        if (!$b) { $pdo->rollBack(); return null; }
        if ($b['payment_status'] === 'paid') { $pdo->commit(); return $b; }
        if ($amountPaise >= 0 && $amountPaise !== (int) round((float) $b['total'] * 100)) {
            error_log("[exotica-api] amount mismatch for {$b['reference']}: got $amountPaise");
            q("UPDATE bookings SET payment_status='paid', razorpay_payment_id=?, paid_at=NOW(), status='conflict',
                note=CONCAT(COALESCE(note,''), 'Paid amount did not match booking total. ') WHERE id=?",
                [$paymentId, $b['id']]);
            $pdo->commit();
            return booking_by('id', $b['id']);
        }
        $room = get_room((int) $b['room_id'], true);
        $stillFree = in_array($b['status'], ['pending', 'expired'], true)
            && is_available($room, $b['check_in'], $b['check_out'], (int) $b['id']);
        // A pending booking with a live hold is already counted; excluding itself, it must fit.
        $newStatus = $stillFree ? 'confirmed' : 'conflict';
        $note = $stillFree ? null : 'Payment received after hold expired and the room was taken — refund from the Razorpay dashboard or move the guest. ';
        q("UPDATE bookings SET payment_status='paid', razorpay_payment_id=?, paid_at=NOW(), status=?,
            note = CASE WHEN ? IS NULL THEN note ELSE CONCAT(COALESCE(note,''), ?) END
           WHERE id = ?", [$paymentId, $newStatus, $note, $note, $b['id']]);
        $pdo->commit();
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        throw $e;
    }
    $b = booking_by('id', $b['id']);
    notify_paid($b);
    return $b;
}

function notify_paid(array $b): void {
    $name = cfg('resort_name', 'Exotica Agonda');
    $lines = [
        "Booking reference: {$b['reference']}",
        "Room: {$b['room_name']}",
        "Check-in: {$b['check_in']}  (from 12:00 pm)",
        "Check-out: {$b['check_out']}  (by 11:00 am)",
        "Nights: {$b['nights']}   Guests: {$b['adults']} adult(s), {$b['children']} child(ren)",
        'Amount paid: INR ' . number_format((float) $b['total'], 2),
    ];
    if ($b['status'] === 'confirmed') {
        send_mail($b['guest_email'], "Your stay at $name is confirmed — {$b['reference']}",
            "Dear {$b['guest_name']},\n\nThank you for booking with $name. Your stay is confirmed.\n\n"
            . implode("\n", $lines) . "\n\nWe look forward to welcoming you.\n\n$name\n" . cfg('site_url'));
    }
    $flag = $b['status'] === 'confirmed' ? 'NEW BOOKING' : 'ACTION NEEDED (' . strtoupper($b['status']) . ')';
    send_mail((string) cfg('resort_email'), "[$flag] {$b['reference']} — {$b['guest_name']}",
        implode("\n", $lines) . "\n\nGuest: {$b['guest_name']} / {$b['guest_email']} / {$b['guest_phone']}\n"
        . "Requests: " . ($b['special_requests'] ?: '-') . "\nRazorpay payment: {$b['razorpay_payment_id']}\n"
        . ($b['note'] ? "Note: {$b['note']}\n" : ''));
}
