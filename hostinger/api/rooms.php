<?php
// GET /api/rooms.php — public list of bookable rooms (no prices; those show at checkout).
require __DIR__ . '/_lib/bootstrap.php';
require_method('GET');
$rows = q('SELECT id, name, max_guests, active, (rate_per_night > 0) AS bookable FROM rooms WHERE active = 1 ORDER BY id')->fetchAll();
foreach ($rows as &$r) { $r['id'] = (int) $r['id']; $r['max_guests'] = (int) $r['max_guests']; $r['bookable'] = (bool) $r['bookable']; unset($r['active']); }
json_out(['rooms' => $rows]);
