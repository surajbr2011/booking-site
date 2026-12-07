<?php
// Local only: create or reset an admin. Usage: php create-admin.php <config.php> <email> <password> [name]
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
[$_, $cfgFile, $email, $pw] = $argv + [null, null, null, null];
$name = $argv[4] ?? 'Admin';
if (!$cfgFile || !$email || !$pw) { fwrite(STDERR, "Usage: php create-admin.php config.php email password [name]\n"); exit(1); }
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) { fwrite(STDERR, "Invalid email\n"); exit(1); }
if (strlen($pw) < 10) { fwrite(STDERR, "Password must be at least 10 characters\n"); exit(1); }
$c = require $cfgFile;
$pdo = new PDO("mysql:host={$c['db_host']};dbname={$c['db_name']};charset=utf8mb4", $c['db_user'], $c['db_pass'], [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
$st = $pdo->prepare('INSERT INTO admins (name, email, password_hash) VALUES (?,?,?) ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), name = VALUES(name)');
$st->execute([$name, strtolower($email), password_hash($pw, PASSWORD_DEFAULT)]);
echo "Admin ready: $email\n";
