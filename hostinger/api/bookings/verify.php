<?php
// POST /api/bookings/verify.php {razorpay_order_id, razorpay_payment_id, razorpay_signature}
// Called by the browser right after Razorpay Checkout succeeds.
require dirname(__DIR__) . '/_lib/bootstrap.php';
require dirname(__DIR__) . '/_lib/booking.php';
require_method('POST');
$in = body();
$orderId = str_in($in, 'razorpay_order_id', 64);
$paymentId = str_in($in, 'razorpay_payment_id', 64);
$signature = str_in($in, 'razorpay_signature', 128);
if (!razorpay_verify_signature($orderId, $paymentId, $signature)) fail('Payment could not be verified', 400);
$b = mark_paid($orderId, $paymentId);
if (!$b) fail('Booking not found', 404);
json_out(['booking' => public_booking($b)]);
