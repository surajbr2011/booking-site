<?php
// POST /api/admin/password.php {current_password, new_password}
require dirname(__DIR__) . '/_lib/bootstrap.php';
require_method('POST');
$admin = require_admin();
$in = body();
$cur = is_string($in['current_password'] ?? null) ? $in['current_password'] : '';
$new = is_string($in['new_password'] ?? null) ? $in['new_password'] : '';
if (strlen($new) < 10) fail('New password must be at least 10 characters');
$hash = q('SELECT password_hash FROM admins WHERE id = ?', [$admin['id']])->fetchColumn();
if (!password_verify($cur, (string) $hash)) fail('Current password is incorrect', 401);
q('UPDATE admins SET password_hash = ? WHERE id = ?', [password_hash($new, PASSWORD_DEFAULT), $admin['id']]);
session_regenerate_id(true);
json_out(['ok' => true]);
