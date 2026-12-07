<?php
// POST /api/auth/logout.php
require dirname(__DIR__) . '/_lib/bootstrap.php';
require_method('POST');
start_session();
$_SESSION = [];
session_regenerate_id(true);
json_out(['ok' => true]);
