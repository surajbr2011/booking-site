<?php
// One-time: create the first admin. POST /api/setup.php {token, name, email, password}
// DELETE THIS FILE from the server once your admin account exists.
require __DIR__ . '/_lib/bootstrap.php';
require_method('POST');
$in = body();
$token = (string) cfg('setup_token', '');
if ($token === '' || str_starts_with($token, 'CHANGE_ME') || strlen($token) < 20) fail('Set a long setup_token in config.php first', 403);
if (!hash_equals($token, (string) ($in['token'] ?? ''))) fail('Invalid setup token', 403);
if ((int) q('SELECT COUNT(*) FROM admins')->fetchColumn() > 0) fail('An admin already exists. Delete setup.php.', 409);
$name = str_in($in, 'name', 120);
$email = email_in($in);
$pw = is_string($in['password'] ?? null) ? $in['password'] : '';
if (strlen($pw) < 10) fail('Password must be at least 10 characters');
q('INSERT INTO admins (name, email, password_hash) VALUES (?,?,?)', [$name, $email, password_hash($pw, PASSWORD_DEFAULT)]);
json_out(['ok' => true, 'message' => 'Admin created. Now delete api/setup.php from the server.'], 201);
