<?php
// POST /api/auth/register.php {name, email, phone, password}
require dirname(__DIR__) . '/_lib/bootstrap.php';
require_method('POST');
$in = body();
$name = str_in($in, 'name', 120);
$email = email_in($in);
$phone = phone_in($in, 'phone', false);
$pw = isset($in['password']) && is_string($in['password']) ? $in['password'] : '';
if (strlen($pw) < 8) fail('Password must be at least 8 characters');
if (strlen($pw) > 200) fail('Password is too long');
throttle_check('register', client_ip());
if (q('SELECT 1 FROM users WHERE email = ?', [$email])->fetchColumn()) {
    throttle_fail('register', client_ip());
    fail('An account with this email already exists. Please sign in.', 409);
}
q('INSERT INTO users (name, email, phone, password_hash) VALUES (?,?,?,?)',
  [$name, $email, $phone ?: null, password_hash($pw, PASSWORD_DEFAULT)]);
$id = (int) db()->lastInsertId();
// Link earlier bookings made with the same email
q('UPDATE bookings SET user_id = ? WHERE user_id IS NULL AND guest_email = ?', [$id, $email]);
start_session();
session_regenerate_id(true);
$_SESSION['user_id'] = $id;
json_out(['user' => current_user()], 201);
