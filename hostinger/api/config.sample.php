<?php
// Copy this file to config.php (same folder) and fill in the real values.
// config.php must never be committed to git.
return [
    // Hostinger hPanel → Databases → MySQL Databases
    'db_host' => 'localhost',
    'db_name' => 'u000000000_exotica',
    'db_user' => 'u000000000_exotica',
    'db_pass' => 'CHANGE_ME',

    // Public URL of the site, no trailing slash. Used for the CORS/Origin check and emails.
    'site_url' => 'https://www.exoticaagonda.com',

    // Razorpay Dashboard → Account & Settings → API Keys (use rzp_test_... keys first)
    'razorpay_key_id'         => 'rzp_test_XXXXXXXXXXXX',
    'razorpay_key_secret'     => 'CHANGE_ME',
    // Razorpay Dashboard → Webhooks → secret you choose for /api/payments/webhook.php
    'razorpay_webhook_secret' => 'CHANGE_ME',

    // Tax added on top of the room rate, in percent (e.g. 12 for 12% GST). 0 = none.
    'tax_percent' => 0,

    // Minutes a room is held while the guest pays.
    'hold_minutes' => 15,

    // Booking/enquiry notifications
    'admin_email' => 'info@exoticaagonda.com',
    'mail_from'   => 'no-reply@exoticaagonda.com',
    'resort_name' => 'Exotica Agonda',

    // One-time token for /api/setup.php (creates the first admin). Use a long random string,
    // then delete setup.php from the server after the admin is created.
    'setup_token' => 'CHANGE_ME_TO_A_LONG_RANDOM_STRING',

    // Leave false on the live site.
    'debug' => false,
];
