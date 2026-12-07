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

    // Rooms: nightly rate in INR (0 = online booking closed), how many rooms of this
    // type you have, max guests per room, and whether online booking is open.
    'rooms' => [
        1 => ['rate' => 0, 'units' => 1, 'max_guests' => 3, 'open' => true], // Deluxe Garden & Pool View Room
        2 => ['rate' => 0, 'units' => 1, 'max_guests' => 3, 'open' => true], // Superior King Room with Pool View
    ],

    'tax_percent'  => 0,
    'hold_minutes' => 15,

    'resort_email' => 'resort@localhost',
    'mail_from'   => 'no-reply@localhost',
    'resort_name' => 'Exotica Agonda',

    'debug'       => true,
];
