<?php
require dirname(__DIR__) . '/_lib/bootstrap.php';
require_method('POST');
start_session();
unset($_SESSION['admin_id']);
session_regenerate_id(true);
json_out(['ok' => true]);
