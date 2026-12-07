<?php
// GET  /api/admin/rooms.php
// POST /api/admin/rooms.php {id, rate_per_night?, units?, max_guests?, active?}
require dirname(__DIR__) . '/_lib/bootstrap.php';
require_method('GET', 'POST');
require_admin();
if (method() === 'POST') {
    $in = body();
    $id = int_in($in, 'id', 1, 1000000);
    if (!q('SELECT 1 FROM rooms WHERE id = ?', [$id])->fetchColumn()) fail('Room not found', 404);
    $sets = []; $p = [];
    if (array_key_exists('rate_per_night', $in)) {
        if (!is_numeric($in['rate_per_night']) || $in['rate_per_night'] < 0 || $in['rate_per_night'] > 1000000) fail('Rate must be a positive amount');
        $sets[] = 'rate_per_night = ?'; $p[] = round((float) $in['rate_per_night'], 2);
    }
    if (array_key_exists('units', $in)) { $sets[] = 'units = ?'; $p[] = int_in($in, 'units', 0, 500); }
    if (array_key_exists('max_guests', $in)) { $sets[] = 'max_guests = ?'; $p[] = int_in($in, 'max_guests', 1, 20); }
    if (array_key_exists('active', $in)) { $sets[] = 'active = ?'; $p[] = !empty($in['active']) ? 1 : 0; }
    if (array_key_exists('name', $in)) { $sets[] = 'name = ?'; $p[] = str_in($in, 'name', 150); }
    if (!$sets) fail('Nothing to update');
    $p[] = $id;
    q('UPDATE rooms SET ' . implode(', ', $sets) . ' WHERE id = ?', $p);
}
$rows = q("SELECT r.*, (SELECT COUNT(*) FROM bookings b WHERE b.room_id = r.id AND b.status='confirmed' AND b.check_out >= CURDATE()) AS upcoming
           FROM rooms r ORDER BY r.id")->fetchAll();
foreach ($rows as &$r) {
    foreach (['id', 'units', 'max_guests', 'upcoming'] as $k) $r[$k] = (int) $r[$k];
    $r['rate_per_night'] = (float) $r['rate_per_night'];
    $r['active'] = (bool) $r['active'];
}
json_out(['rooms' => $rows, 'tax_percent' => (float) cfg('tax_percent', 0)]);
