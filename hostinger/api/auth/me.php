<?php
// GET /api/auth/me.php — current guest or null
require dirname(__DIR__) . '/_lib/bootstrap.php';
require_method('GET');
json_out(['user' => current_user()]);
