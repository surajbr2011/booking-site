<?php
// Local testing on XAMPP (Windows). Copied to C:\xampp\htdocs\api\config.php by run-local-xampp.bat.
return [
    'db_host' => '127.0.0.1',
    'db_name' => 'exotica_local',
    'db_user' => 'root',
    'db_pass' => '',               // XAMPP default: empty

    'site_url' => 'http://localhost',

    // Put your Razorpay TEST keys here to try payments locally (rzp_test_...).
    'razorpay_key_id'         => 'rzp_test_XXXXXXXXXXXX',
    'razorpay_key_secret'     => 'CHANGE_ME',
    'razorpay_webhook_secret' => 'not-used-locally',

    'tax_percent'  => 0,
    'hold_minutes' => 15,

    'admin_email' => 'admin@localhost',
    'mail_from'   => 'no-reply@localhost',
    'resort_name' => 'Exotica Agonda',

    'setup_token' => '',   // not used locally; the .bat creates the admin directly
    'debug'       => true,
];
