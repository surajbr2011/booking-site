<?php
// POST /api/quote.php {room_id, check_in, check_out, adults, children}
// Returns price + availability for the checkout summary.
require __DIR__ . '/_lib/bootstrap.php';
require __DIR__ . '/_lib/booking.php';
require_method('POST');
$quote = build_quote(body());
$available = is_available($quote['room'], $quote['check_in'], $quote['check_out']);
unset($quote['room']);
json_out(['quote' => $quote, 'available' => $available]);
