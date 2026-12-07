<?php
// POST /api/auth/logout.php — signs the guest out (keeps an admin session if any).
require dirname(__DIR__) . '/_lib/bootstrap.php';
require_method('POST');
start_session();
unset($_SESSION['user_id']);
session_regenerate_id(true);
json_out(['ok' => true]);
