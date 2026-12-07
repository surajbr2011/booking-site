<?php
// POST /api/bookings/create.php
// {room_id, check_in, check_out, adults, children, name, email, phone, special_requests?}
// Holds the room for a few minutes and opens a Razorpay order for the guest to pay.
require dirname(__DIR__) . '/_lib/bootstrap.php';
require dirname(__DIR__) . '/_lib/booking.php';
require_method('POST');
$in = body();
$quote = build_quote($in);
$name = str_in($in, 'name', 120);
$email = email_in($in);
$phone = phone_in($in, 'phone', true);
$requests = str_in($in, 'special_requests', 1000, false);
$user = current_user();

expire_stale_holds();
$recent = (int) q("SELECT COUNT(*) FROM bookings WHERE guest_email = ? AND status = 'pending' AND created_at > (NOW() - INTERVAL 1 HOUR)", [$email])->fetchColumn();
if ($recent >= 5) fail('Too many unfinished bookings. Please complete payment or try again later.', 429);

$pdo = db();
$hold = (int) cfg('hold_minutes', 15);
$pdo->beginTransaction();
try {
    // Lock the room row so two guests cannot grab the last unit at the same time.
    $room = q('SELECT * FROM rooms WHERE id = ? FOR UPDATE', [$quote['room_id']])->fetch();
    if (!is_available($room, $quote['check_in'], $quote['check_out'])) {
        $pdo->rollBack();
        fail('Sorry, this room is no longer available for those dates. Please choose other dates.', 409);
    }
    $ref = new_reference();
    q("INSERT INTO bookings (reference, user_id, room_id, check_in, check_out, nights, adults, children,
        guest_name, guest_email, guest_phone, special_requests, rate_per_night, subtotal, tax, total, currency,
        status, payment_status, hold_expires_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?, 'INR', 'pending', 'unpaid', NOW() + INTERVAL $hold MINUTE)", [
        $ref, $user['id'] ?? null, $quote['room_id'], $quote['check_in'], $quote['check_out'], $quote['nights'],
        $quote['adults'], $quote['children'], $name, $email, $phone, $requests ?: null,
        $quote['rate_per_night'], $quote['subtotal'], $quote['tax'], $quote['total'],
    ]);
    $bookingId = (int) $pdo->lastInsertId();
    $pdo->commit();
} catch (Throwable $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    throw $e;
}

$amountPaise = (int) round($quote['total'] * 100);
try {
    $order = razorpay_create_order($amountPaise, $ref, [
        'booking_reference' => $ref,
        'room' => $quote['room_name'],
        'dates' => $quote['check_in'] . ' to ' . $quote['check_out'],
    ]);
} catch (Throwable $e) {
    error_log('[exotica-api] ' . $e->getMessage());
    q("UPDATE bookings SET status = 'expired', hold_expires_at = NOW() WHERE id = ?", [$bookingId]);
    fail('Payment gateway is not reachable right now. Please try again in a few minutes.', 502);
}
q('UPDATE bookings SET razorpay_order_id = ? WHERE id = ?', [$order['id'], $bookingId]);

json_out([
    'booking' => public_booking(booking_by('id', $bookingId)),
    'hold_minutes' => $hold,
    'razorpay' => [
        'key' => cfg('razorpay_key_id'),
        'order_id' => $order['id'],
        'amount' => $amountPaise,
        'currency' => 'INR',
        'name' => cfg('resort_name', 'Exotica Agonda'),
        'description' => $quote['room_name'] . ' · ' . $quote['nights'] . ' night(s)',
        'prefill' => ['name' => $name, 'email' => $email, 'contact' => $phone],
    ],
], 201);
