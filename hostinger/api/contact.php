<?php
// POST /api/contact.php {name, email, phone?, subject?, message, website?}
require __DIR__ . '/_lib/bootstrap.php';
require_method('POST');
$in = body();
// Honeypot: real visitors never fill this hidden field.
if (!empty($in['website'])) json_out(['ok' => true]);
$name = str_in($in, 'name', 120);
$email = email_in($in);
$phone = phone_in($in, 'phone', false);
$subject = str_in($in, 'subject', 200, false);
$message = str_in($in, 'message', 5000);
$recent = (int) q('SELECT COUNT(*) FROM contact_messages WHERE ip = ? AND created_at > (NOW() - INTERVAL 1 HOUR)', [client_ip()])->fetchColumn();
if ($recent >= 5) fail('Too many messages. Please try again later.', 429);
q('INSERT INTO contact_messages (name, email, phone, subject, message, ip) VALUES (?,?,?,?,?,?)',
  [$name, $email, $phone ?: null, $subject ?: null, $message, client_ip()]);
send_mail((string) cfg('resort_email'), 'Website enquiry: ' . ($subject ?: $name),
  "From: $name <$email>" . ($phone ? " / $phone" : '') . "\n\n$message");
json_out(['ok' => true]);
