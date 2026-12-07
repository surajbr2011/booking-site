<?php
// GET /api/bookings/mine.php — signed-in guest's bookings
require dirname(__DIR__) . '/_lib/bootstrap.php';
require dirname(__DIR__) . '/_lib/booking.php';
require_method('GET');
$u = require_user();
$rows = q("SELECT b.*, r.name AS room_name FROM bookings b JOIN rooms r ON r.id = b.room_id
           WHERE (b.user_id = ? OR b.guest_email = ?) AND NOT (b.status IN ('pending','expired') AND b.payment_status = 'unpaid')
           ORDER BY b.check_in DESC", [$u['id'], $u['email']])->fetchAll();
json_out(['bookings' => array_map('public_booking', $rows)]);
