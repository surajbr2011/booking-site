<?php
// POST /api/bookings/release.php {order_id} — frees an unpaid hold when the guest goes back to change dates.
require dirname(__DIR__) . '/_lib/bootstrap.php';
require_method('POST');
$orderId = str_in(body(), 'order_id', 64);
q("UPDATE bookings SET status = 'expired', hold_expires_at = NOW()
   WHERE razorpay_order_id = ? AND status = 'pending' AND payment_status IN ('unpaid','failed')", [$orderId]);
json_out(['ok' => true]);
