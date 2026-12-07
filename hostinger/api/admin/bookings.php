<?php
// GET  /api/admin/bookings.php?status=&q=&from=&to=&page=  — list
// POST /api/admin/bookings.php {reference, action: confirm|cancel|refunded|note, note?}
require dirname(__DIR__) . '/_lib/bootstrap.php';
require dirname(__DIR__) . '/_lib/booking.php';
require_method('GET', 'POST');
require_admin();

if (method() === 'GET') {
    expire_stale_holds();
    $where = ["NOT (b.status IN ('pending','expired') AND b.payment_status = 'unpaid' AND COALESCE(b.hold_expires_at, NOW()) < NOW())"];
    $p = [];
    $status = $_GET['status'] ?? '';
    if ($status === 'abandoned') {
        $where = ["b.payment_status = 'unpaid' AND b.status IN ('pending','expired')"];
    } elseif (in_array($status, ['pending', 'confirmed', 'cancelled', 'conflict'], true)) {
        $where[] = 'b.status = ?'; $p[] = $status;
    }
    if (!empty($_GET['q']) && is_string($_GET['q'])) {
        $like = '%' . mb_substr(trim($_GET['q']), 0, 100) . '%';
        $where[] = '(b.reference LIKE ? OR b.guest_name LIKE ? OR b.guest_email LIKE ? OR b.guest_phone LIKE ?)';
        array_push($p, $like, $like, $like, $like);
    }
    foreach (['from' => 'b.check_out >= ?', 'to' => 'b.check_in <= ?'] as $k => $cond) {
        if (!empty($_GET[$k]) && is_string($_GET[$k]) && preg_match('/^\d{4}-\d{2}-\d{2}$/', $_GET[$k])) { $where[] = $cond; $p[] = $_GET[$k]; }
    }
    $page = max(1, (int) ($_GET['page'] ?? 1));
    $per = 50;
    $sqlWhere = implode(' AND ', $where);
    $total = (int) q("SELECT COUNT(*) FROM bookings b WHERE $sqlWhere", $p)->fetchColumn();
    $rows = q("SELECT b.*, r.name AS room_name FROM bookings b JOIN rooms r ON r.id = b.room_id
               WHERE $sqlWhere ORDER BY b.check_in DESC, b.id DESC LIMIT $per OFFSET " . (($page - 1) * $per), $p)->fetchAll();
    $out = array_map(function ($b) {
        return public_booking($b) + [
            'razorpay_payment_id' => $b['razorpay_payment_id'],
            'razorpay_order_id' => $b['razorpay_order_id'],
            'admin_note' => $b['admin_note'],
            'hold_expires_at' => $b['hold_expires_at'],
            'registered' => $b['user_id'] !== null,
        ];
    }, $rows);
    json_out(['bookings' => $out, 'total' => $total, 'page' => $page, 'per_page' => $per]);
}

$in = body();
$ref = strtoupper(str_in($in, 'reference', 20));
$action = str_in($in, 'action', 20);
$note = str_in($in, 'note', 1000, false);
$pdo = db();
$pdo->beginTransaction();
try {
    $b = booking_by('reference', $ref, true);
    if (!$b) { $pdo->rollBack(); fail('Booking not found', 404); }
    switch ($action) {
        case 'confirm':
            // e.g. resolve a 'conflict' after moving dates, or confirm a pay-at-resort arrangement
            $room = q('SELECT * FROM rooms WHERE id = ? FOR UPDATE', [$b['room_id']])->fetch();
            if (!is_available($room, $b['check_in'], $b['check_out'], (int) $b['id'])) {
                $pdo->rollBack();
                fail('Room is fully booked for these dates — cancel another booking first', 409);
            }
            q("UPDATE bookings SET status='confirmed' WHERE id=?", [$b['id']]);
            break;
        case 'cancel':
            q("UPDATE bookings SET status='cancelled' WHERE id=?", [$b['id']]);
            break;
        case 'refunded':
            if ($b['payment_status'] !== 'paid') { $pdo->rollBack(); fail('Only paid bookings can be marked refunded'); }
            q("UPDATE bookings SET payment_status='refunded', status='cancelled' WHERE id=?", [$b['id']]);
            break;
        case 'note':
            break;
        default:
            $pdo->rollBack();
            fail('Unknown action');
    }
    if ($note !== '') q('UPDATE bookings SET admin_note = ? WHERE id = ?', [$note, $b['id']]);
    $pdo->commit();
} catch (Throwable $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    throw $e;
}
json_out(['booking' => public_booking(booking_by('id', $b['id']))]);
