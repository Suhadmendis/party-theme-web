<?php
require_once __DIR__ . '/../config.php';

const TOKEN_TTL_DAYS = 30;

function generate_token(): string
{
    return bin2hex(random_bytes(32));
}

// Tokens are stored as a SHA-256 hash, so a copy of the database does not
// give anyone a working login. The browser keeps the plain token.
function token_hash(string $token): string
{
    return hash('sha256', $token);
}

function bearer_token(): ?string
{
    // Some Apache and CGI setups move or drop the Authorization header.
    $header = $_SERVER['HTTP_AUTHORIZATION']
        ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION']
        ?? '';
    if ($header === '' && function_exists('apache_request_headers')) {
        foreach (apache_request_headers() as $name => $value) {
            if (strcasecmp($name, 'Authorization') === 0) { $header = $value; break; }
        }
    }
    if (preg_match('/^Bearer\s+([A-Fa-f0-9]{64})$/', trim($header), $m)) {
        return $m[1];
    }
    return null;
}

// Returns the logged-in, active seller (without password hash), or null.
function current_seller(): ?array
{
    $token = bearer_token();
    if (!$token) return null;

    $stmt = db()->prepare("
        SELECT s.id, s.name, s.username, s.email, s.role, s.status
        FROM seller_tokens t
        JOIN sellers s ON s.id = t.seller_id
        WHERE t.token = ? AND t.expires_at > NOW() AND s.status = 'active'
    ");
    $stmt->execute([token_hash($token)]);
    $seller = $stmt->fetch();
    return $seller ?: null;
}

function require_seller(): array
{
    $seller = current_seller();
    if (!$seller) json_error('Unauthorized', 401);
    return $seller;
}
