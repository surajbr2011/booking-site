<?php
// GET /api/rooms.php — public list of rooms open for online booking (no prices; those show at checkout).
require __DIR__ . '/_lib/bootstrap.php';
require __DIR__ . '/_lib/booking.php';
require_method('GET');
$out = [];
foreach (q('SELECT id FROM rooms ORDER BY id')->fetchAll() as $r) {
    $room = get_room((int) $r['id']);
    if (!$room['active']) continue;
    $out[] = ['id' => $room['id'], 'name' => $room['name'], 'max_guests' => $room['max_guests'], 'bookable' => $room['rate_per_night'] > 0];
}
json_out(['rooms' => $out]);
