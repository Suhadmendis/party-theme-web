<?php
// Copy this file to server/config.local.php on each server and fill it in.
// config.local.php is ignored by git, so real passwords never reach GitHub.
// Any value can also be set as an environment variable of the same name.
return [
    'DB_HOST' => 'localhost',
    'DB_PORT' => 3306,
    'DB_NAME' => 'party_theme_db',
    'DB_USER' => 'root',
    'DB_PASS' => '',

    'RESEND_API_KEY' => '',
    'FROM_EMAIL' => 'quotes@chasingdreamsevents.com',
    'FROM_NAME' => 'Chasing Dreams Events',
    'REPLY_TO_EMAIL' => '',
    'CURRENCY_CODE' => 'USD',

    'CLOUDINARY_CLOUD_NAME' => '',
    'CLOUDINARY_API_KEY' => '',
    'CLOUDINARY_API_SECRET' => '',

    'ALLOWED_ORIGINS' => 'https://partytheme.lk,https://www.partytheme.lk',
];
