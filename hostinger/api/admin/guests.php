<?php
// GET /api/admin/guests.php — registered guest accounts
require dirname(__DIR__) . '/_lib/bootstrap.php';
require_method('GET');
require_admin();
$rows = q("SELECT u.id, u.name, u.email, u.phone, u.created_at,
             (SELECT COUNT(*) FROM bookings b WHERE b.user_id = u.id AND b.payment_status='paid') AS paid_bookings
           FROM users u ORDER BY u.created_at DESC LIMIT 1000")->fetchAll();
foreach ($rows as &$r) { $r['id'] = (int) $r['id']; $r['paid_bookings'] = (int) $r['paid_bookings']; }
json_out(['guests' => $rows]);
