<?php
// Shared backend setup: settings, database connection and JSON helpers.
//
// No passwords or keys live in this file, because the repository is public.
// Each server keeps its own settings in server/config.local.php (not tracked
// by git; copy server/config.local.example.php) or in environment variables.
// Environment variables win over config.local.php.

$__localConfig = [];
if (is_file(__DIR__ . '/config.local.php')) {
    $__loaded = require __DIR__ . '/config.local.php';
    if (is_array($__loaded)) $__localConfig = $__loaded;
}

function config_value(string $name, $default = '')
{
    global $__localConfig;
    $env = getenv($name);
    if ($env !== false && $env !== '') return $env;
    if (is_array($__localConfig) && array_key_exists($name, $__localConfig)) return $__localConfig[$name];
    return $default;
}

define('DB_HOST', (string)config_value('DB_HOST', 'localhost'));
define('DB_PORT', (int)config_value('DB_PORT', 3306));
define('DB_NAME', (string)config_value('DB_NAME', 'party_theme_db'));
define('DB_USER', (string)config_value('DB_USER', 'root'));
define('DB_PASS', (string)config_value('DB_PASS', ''));

// Resend (email delivery). Quotation emails fail with a clear error until set.
define('RESEND_API_KEY', (string)config_value('RESEND_API_KEY', ''));
define('FROM_EMAIL', (string)config_value('FROM_EMAIL', 'quotes@chasingdreamsevents.com'));
define('FROM_NAME', (string)config_value('FROM_NAME', 'Chasing Dreams Events'));
// Where customer replies to a quotation email go. Empty = same as FROM_EMAIL.
define('REPLY_TO_EMAIL', (string)config_value('REPLY_TO_EMAIL', ''));
// Currency shown on quotations and emails.
define('CURRENCY_CODE', (string)config_value('CURRENCY_CODE', 'USD'));

// Cloudinary (product images and metadata).
define('CLOUDINARY_CLOUD_NAME', (string)config_value('CLOUDINARY_CLOUD_NAME', ''));
define('CLOUDINARY_API_KEY', (string)config_value('CLOUDINARY_API_KEY', ''));
define('CLOUDINARY_API_SECRET', (string)config_value('CLOUDINARY_API_SECRET', ''));

// Other sites allowed to call this API from a browser (comma separated).
// Requests from the site itself need no entry.
define('ALLOWED_ORIGINS', (string)config_value('ALLOWED_ORIGINS', 'https://partytheme.lk,https://www.partytheme.lk'));

// Seconds to wait for Cloudinary or Resend before giving up.
const HTTP_TIMEOUT_SECONDS = 15;

function db(): PDO
{
    static $pdo = null;
    if ($pdo === null) {
        $dsn = 'mysql:host=' . DB_HOST . ';port=' . DB_PORT . ';dbname=' . DB_NAME . ';charset=utf8mb4';
        try {
            $pdo = new PDO($dsn, DB_USER, DB_PASS, [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_TIMEOUT => 10,
            ]);
        } catch (PDOException $e) {
            error_log('DB connection failed: ' . $e->getMessage());
            json_error('The service is unavailable right now. Please try again shortly.', 503);
        }
    }
    return $pdo;
}

function allowed_origins(): array
{
    return array_values(array_filter(array_map('trim', explode(',', ALLOWED_ORIGINS))));
}

function send_cors_headers(): void
{
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin !== '' && in_array($origin, allowed_origins(), true)) {
        header('Access-Control-Allow-Origin: ' . $origin);
        header('Vary: Origin');
        header('Access-Control-Allow-Headers: Content-Type, Authorization');
        header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
    }
    // API replies can hold seller and customer data: never cache or frame them.
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    header('X-Frame-Options: DENY');
    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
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

// Logs the real error for the owner and gives the browser a plain message.
function server_error(Throwable $e, string $publicMessage = 'Something went wrong on our side. Please try again.'): void
{
    error_log(get_class($e) . ': ' . $e->getMessage());
    json_error($publicMessage, 500);
}

function read_json_body(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === '' || $raw === false) return [];
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}

// Returns a trimmed string, or null when missing. A value that is not plain
// text or a number is rejected with a 400.
function body_string(array $body, string $key, int $maxLength = 255): ?string
{
    if (!array_key_exists($key, $body) || $body[$key] === null) return null;
    $value = $body[$key];
    if (is_int($value) || is_float($value)) $value = (string)$value;
    if (!is_string($value)) json_error("$key must be text.", 400);
    $value = trim($value);
    if (mb_strlen($value) > $maxLength) json_error("$key is too long.", 400);
    return $value;
}

function query_string(string $key, int $maxLength = 255): string
{
    $value = $_GET[$key] ?? '';
    if (!is_string($value)) json_error("$key must be text.", 400);
    $value = trim($value);
    if (mb_strlen($value) > $maxLength) json_error("$key is too long.", 400);
    return $value;
}

// Sends an HTTP request with a timeout. Returns [body, status, errorText].
function http_request(string $url, array $options = []): array
{
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 5,
        CURLOPT_TIMEOUT => HTTP_TIMEOUT_SECONDS,
    ] + $options);
    $body = curl_exec($ch);
    $status = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $error = $body === false ? curl_error($ch) : '';
    curl_close($ch);
    return [$body === false ? '' : (string)$body, $status, $error];
}
