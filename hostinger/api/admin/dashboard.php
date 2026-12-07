<?php
// GET /api/admin/dashboard.php — headline numbers for the admin home page
require dirname(__DIR__) . '/_lib/bootstrap.php';
require dirname(__DIR__) . '/_lib/booking.php';
require_method('GET');
require_admin();
$one = fn($sql, $p = []) => q($sql, $p)->fetchColumn();
$stats = [
    'confirmed_upcoming' => (int) $one("SELECT COUNT(*) FROM bookings WHERE status='confirmed' AND check_out >= CURDATE()"),
    'arrivals_today' => (int) $one("SELECT COUNT(*) FROM bookings WHERE status='confirmed' AND check_in = CURDATE()"),
    'departures_today' => (int) $one("SELECT COUNT(*) FROM bookings WHERE status='confirmed' AND check_out = CURDATE()"),
    'in_house' => (int) $one("SELECT COUNT(*) FROM bookings WHERE status='confirmed' AND check_in <= CURDATE() AND check_out > CURDATE()"),
    'needs_attention' => (int) $one("SELECT COUNT(*) FROM bookings WHERE status='conflict'"),
    'revenue_this_month' => (float) $one("SELECT COALESCE(SUM(total),0) FROM bookings WHERE payment_status='paid' AND status<>'cancelled' AND paid_at >= DATE_FORMAT(CURDATE(),'%Y-%m-01')"),
    'revenue_total' => (float) $one("SELECT COALESCE(SUM(total),0) FROM bookings WHERE payment_status='paid' AND status<>'cancelled'"),
    'unread_messages' => (int) $one('SELECT COUNT(*) FROM contact_messages WHERE is_read = 0'),
    'guests_registered' => (int) $one('SELECT COUNT(*) FROM users'),
];
$monthly = q("SELECT DATE_FORMAT(paid_at,'%Y-%m') AS month, COUNT(*) AS bookings, SUM(total) AS revenue
              FROM bookings WHERE payment_status='paid' AND status<>'cancelled' AND paid_at >= (CURDATE() - INTERVAL 11 MONTH)
              GROUP BY month ORDER BY month")->fetchAll();
$recent = q("SELECT b.*, r.name AS room_name FROM bookings b JOIN rooms r ON r.id=b.room_id
             WHERE b.payment_status='paid' OR b.status IN ('confirmed','cancelled','conflict')
             ORDER BY b.created_at DESC LIMIT 8")->fetchAll();
json_out([
    'stats' => $stats,
    'monthly' => array_map(fn($m) => ['month' => $m['month'], 'bookings' => (int) $m['bookings'], 'revenue' => (float) $m['revenue']], $monthly),
    'recent' => array_map('public_booking', $recent),
]);
