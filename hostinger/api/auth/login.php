<?php
// POST /api/auth/login.php {email, password}
require dirname(__DIR__) . '/_lib/bootstrap.php';
require_method('POST');
$in = body();
$email = email_in($in);
$pw = isset($in['password']) && is_string($in['password']) ? $in['password'] : '';
throttle_check('user', $email);
$u = q('SELECT id, password_hash FROM users WHERE email = ?', [$email])->fetch();
if (!$u || !password_verify($pw, $u['password_hash'])) {
    throttle_fail('user', $email);
    fail('Incorrect email or password', 401);
}
throttle_clear('user', $email);
if (password_needs_rehash($u['password_hash'], PASSWORD_DEFAULT)) {
    q('UPDATE users SET password_hash = ? WHERE id = ?', [password_hash($pw, PASSWORD_DEFAULT), $u['id']]);
}
start_session();
session_regenerate_id(true);
$_SESSION['user_id'] = (int) $u['id'];
json_out(['user' => current_user()]);
