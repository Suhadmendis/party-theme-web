<?php
require_once __DIR__ . '/config.php';

send_cors_headers();

$stmt = db()->query("SELECT * FROM company WHERE id = 1");
$company = $stmt->fetch();

if (!$company) json_error('Company record not found.', 404);

json_response($company);
