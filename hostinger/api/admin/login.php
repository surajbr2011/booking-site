<?php
// POST /api/admin/login.php {email, password}
require dirname(__DIR__) . '/_lib/bootstrap.php';
require_method('POST');
$in = body();
$email = email_in($in);
$pw = isset($in['password']) && is_string($in['password']) ? $in['password'] : '';
throttle_check('admin', $email);
$a = q('SELECT id, password_hash FROM admins WHERE email = ?', [$email])->fetch();
if (!$a || !password_verify($pw, $a['password_hash'])) {
    throttle_fail('admin', $email);
    fail('Incorrect email or password', 401);
}
throttle_clear('admin', $email);
start_session();
session_regenerate_id(true);
$_SESSION['admin_id'] = (int) $a['id'];
q('UPDATE admins SET last_login_at = NOW() WHERE id = ?', [$a['id']]);
json_out(['admin' => current_admin()]);
