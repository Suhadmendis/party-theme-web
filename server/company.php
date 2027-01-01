<?php
require_once __DIR__ . '/config.php';

send_cors_headers();

// Only these fields are public. Internal ones, such as the quotation counter,
// stay on the server.
const PUBLIC_COMPANY_FIELDS = [
    'company_name', 'tagline', 'description', 'about_text',
    'address_line1', 'address_line2', 'city', 'state', 'postal_code', 'country',
    'phone', 'email', 'website', 'service_area', 'logo_url',
];

try {
    $company = db()->query("SELECT * FROM company WHERE id = 1")->fetch();
} catch (Throwable $e) {
    server_error($e);
}

if (!$company) json_error('Company record not found.', 404);

$public = array_intersect_key($company, array_flip(PUBLIC_COMPANY_FIELDS));
header('Cache-Control: public, max-age=300');
json_response($public);
