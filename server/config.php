<?php
// MySQL connection for the party-theme-web backend (replaces Supabase).
// Same cPanel MySQL server used by the ones-n-zeros-erp GPS module.

define('DB_HOST', '209.42.255.1');
define('DB_PORT', 3306);
define('DB_NAME', 'onesnzer_partytheme');
define('DB_USER', 'onesnzer_akila');
define('DB_PASS', 'SaGaRa4000');

// Resend (email delivery) — fill in before deploying; quotation emails will
// fail with a clear error until this is set.
define('RESEND_API_KEY', '');
define('FROM_EMAIL', 'quotes@chasingdreamsevents.com');
define('FROM_NAME', 'Chasing Dreams Events');

// Cloudinary (product images/metadata) — migrated from the old server/GENERAL.php.
define('CLOUDINARY_CLOUD_NAME', 'dic13326d');
define('CLOUDINARY_API_KEY', '933634414754845');
define('CLOUDINARY_API_SECRET', 'DunCWR1RWwNFH_hgfMaaPwl8rOs');

function db(): PDO
{
    static $pdo = null;
    if ($pdo === null) {
        $dsn = 'mysql:host=' . DB_HOST . ';port=' . DB_PORT . ';dbname=' . DB_NAME . ';charset=utf8mb4';
        $pdo = new PDO($dsn, DB_USER, DB_PASS, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]);
    }
    return $pdo;
}

function send_cors_headers(): void
{
    header('Access-Control-Allow-Origin: *');
    header('Access-Control-Allow-Headers: Content-Type, Authorization');
    header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
}

function json_response($body, int $status = 200): void
{
    http_response_code($status);
    header('Content-Type: application/json');
    echo json_encode($body);
    exit;
}

function json_error(string $message, int $status = 400): void
{
    json_response(['error' => $message], $status);
}

function read_json_body(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === '' || $raw === false) return [];
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}
