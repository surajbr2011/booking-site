<?php
// POST /api/payments/webhook.php — Razorpay webhook (events: payment.captured, order.paid).
// Backup path: confirms the booking even if the guest closes the browser before verify.php runs.
require dirname(__DIR__) . '/_lib/bootstrap.php';
require dirname(__DIR__) . '/_lib/booking.php';
if (method() !== 'POST') fail('Method not allowed', 405);
$raw = file_get_contents('php://input') ?: '';
$sig = $_SERVER['HTTP_X_RAZORPAY_SIGNATURE'] ?? '';
$expected = hash_hmac('sha256', $raw, (string) cfg('razorpay_webhook_secret'));
if ($sig === '' || !hash_equals($expected, $sig)) fail('Invalid signature', 400);
$evt = json_decode($raw, true);
if (!is_array($evt)) fail('Bad payload', 400);
$event = $evt['event'] ?? '';
if (in_array($event, ['payment.captured', 'order.paid'], true)) {
    $p = $evt['payload']['payment']['entity'] ?? [];
    $orderId = (string) ($p['order_id'] ?? ($evt['payload']['order']['entity']['id'] ?? ''));
    $paymentId = (string) ($p['id'] ?? '');
    $amount = isset($p['amount']) ? (int) $p['amount'] : -1;
    if ($orderId !== '' && $paymentId !== '') mark_paid($orderId, $paymentId, $amount);
} elseif ($event === 'payment.failed') {
    $p = $evt['payload']['payment']['entity'] ?? [];
    if (!empty($p['order_id'])) {
        q("UPDATE bookings SET payment_status = 'failed' WHERE razorpay_order_id = ? AND payment_status = 'unpaid'", [$p['order_id']]);
    }
}
json_out(['ok' => true]);
