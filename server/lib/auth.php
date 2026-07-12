<?php
require_once __DIR__ . '/../config.php';

const TOKEN_TTL_DAYS = 30;

function generate_token(): string
{
    return bin2hex(random_bytes(32));
}

function bearer_token(): ?string
{
    $header = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
    if (preg_match('/^Bearer\s+(.+)$/i', $header, $m)) {
        return $m[1];
    }
    return null;
}

// Returns the authenticated seller row (with password_hash stripped), or null.
function current_seller(): ?array
{
    $token = bearer_token();
    if (!$token) return null;

    $stmt = db()->prepare("
        SELECT s.id, s.name, s.username, s.email, s.role, s.status
        FROM seller_tokens t
        JOIN sellers s ON s.id = t.seller_id
        WHERE t.token = ? AND t.expires_at > NOW()
    ");
    $stmt->execute([$token]);
    $seller = $stmt->fetch();
    return $seller ?: null;
}

function require_seller(): array
{
    $seller = current_seller();
    if (!$seller) json_error('Unauthorized', 401);
    return $seller;
}
