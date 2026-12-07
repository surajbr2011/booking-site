<?php
require dirname(__DIR__) . '/_lib/bootstrap.php';
require_method('GET');
json_out(['admin' => current_admin()]);
