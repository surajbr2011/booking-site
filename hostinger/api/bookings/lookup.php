<?php
// POST /api/bookings/lookup.php {reference, email} — guests without an account can check a booking.
require dirname(__DIR__) . '/_lib/bootstrap.php';
require dirname(__DIR__) . '/_lib/booking.php';
require_method('POST');
$in = body();
$ref = strtoupper(str_in($in, 'reference', 20));
$email = email_in($in);
throttle_check('lookup', client_ip());
$b = booking_by('reference', $ref);
if (!$b || !hash_equals(strtolower($b['guest_email']), $email)) {
    throttle_fail('lookup', client_ip());
    fail('No booking found for that reference and email', 404);
}
json_out(['booking' => public_booking($b)]);
