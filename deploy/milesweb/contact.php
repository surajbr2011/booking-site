<?php
// The Exotica Agonda — contact & enquiry form handler for MilesWeb (cPanel, PHP 8).
// Emails each enquiry to the resort. No database needed.

// ===== Settings =====
const RESORT_EMAIL = 'info@theexoticaagonda.in';   // where enquiries are delivered
const MAIL_FROM    = 'info@theexoticaagonda.in'; // sender address (mailbox in cPanel → Email Accounts)
const SITE_HOSTS   = ['theexoticaagonda.in', 'www.theexoticaagonda.in'];
// ====================

date_default_timezone_set('Asia/Kolkata');
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

function out(int $code, array $data): void { http_response_code($code); echo json_encode($data); exit; }

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') out(405, ['error' => 'Method not allowed']);

// Only accept posts from this website (blocks cross-site spam)
$origin = $_SERVER['HTTP_ORIGIN'] ?? ($_SERVER['HTTP_REFERER'] ?? '');
$host = parse_url($origin, PHP_URL_HOST) ?: '';
if (!in_array(strtolower($host), SITE_HOSTS, true) && $host !== ($_SERVER['HTTP_HOST'] ?? '')) out(403, ['error' => 'Request blocked']);

// Honeypot: real visitors leave this empty
if (!empty($_POST['bot-field'])) out(200, ['ok' => true]);

// Simple rate limit: 5 messages per IP per hour (files in the system temp folder)
$ip = $_SERVER['REMOTE_ADDR'] ?? '0';
$bucket = sys_get_temp_dir() . '/exotica_contact_' . md5($ip);
$hits = array_filter(array_map('intval', @file($bucket, FILE_IGNORE_NEW_LINES) ?: []), fn($t) => $t > time() - 3600);
if (count($hits) >= 5) out(429, ['error' => 'Too many messages. Please try again later or call us.']);
$hits[] = time();
@file_put_contents($bucket, implode("\n", $hits));

function field(string $k, int $max): string {
    $v = trim((string) ($_POST[$k] ?? ''));
    $v = str_replace(["\r", "\0"], '', $v);
    return mb_substr($v, 0, $max);
}
$form    = field('form-name', 20) === 'enquiry' ? 'Footer enquiry' : 'Contact form';
$name    = field('name', 120);
$email   = field('email', 190);
$phone   = field('phone', 30);
$subject = field('subject', 200);
$message = field('message', 5000);

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) out(400, ['error' => 'Please enter a valid email address.']);
if ($message === '') out(400, ['error' => 'Please write a message.']);
if ($phone !== '' && !preg_match('/^\+?[0-9 ()\-.]{7,20}$/', $phone)) out(400, ['error' => 'Please enter a valid phone number.']);

$clean = fn($s) => str_replace(["\n", "\r"], ' ', $s);
$title = $subject !== '' ? $subject : "Website enquiry" . ($name !== '' ? " from $name" : '');
$body = "$form — theexoticaagonda.in\n\n"
      . "Name:    " . ($name ?: '-') . "\n"
      . "Email:   $email\n"
      . "Phone:   " . ($phone ?: '-') . "\n"
      . "Sent:    " . date('d M Y, h:i A') . " (IST)\n\n"
      . $message . "\n";

$headers = [
    'From: The Exotica Agonda Website <' . MAIL_FROM . '>',
    'Reply-To: ' . $clean($email),
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
];
$ok = @mail(RESORT_EMAIL, '=?UTF-8?B?' . base64_encode($clean($title)) . '?=', $body, implode("\r\n", $headers), '-f' . MAIL_FROM);
if (!$ok) out(500, ['error' => 'Sorry, your message could not be sent. Please call us on +91-8088369946.']);
out(200, ['ok' => true]);
