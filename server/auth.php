<?php
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/lib/auth.php';
require_once __DIR__ . '/lib/rate_limit.php';

send_cors_headers();

$action = query_string('action', 20);
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

try {
    if ($action === 'login' && $method === 'POST') {
        $body = read_json_body();
        $email = body_string($body, 'email', 254) ?? '';
        $password = $body['password'] ?? '';
        if (!is_string($password)) $password = '';
        if ($email === '' || $password === '') {
            json_error('Email and password are required.', 400);
        }

        // Limit failed attempts per address and per network address.
        $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
        $keys = ['email|' . mb_strtolower($email), 'ip|' . $ip];
        foreach ($keys as $key) {
            if (login_is_locked($key)) {
                json_error('Too many failed attempts. Please wait 15 minutes and try again.', 429);
            }
        }

        $stmt = db()->prepare("SELECT id, name, username, email, password_hash, role, status FROM sellers WHERE email = ?");
        $stmt->execute([$email]);
        $seller = $stmt->fetch();

        if (!$seller || !$seller['password_hash'] || !password_verify($password, $seller['password_hash'])) {
            foreach ($keys as $key) login_record_failure($key);
            json_error('Invalid email or password.', 401);
        }
        if ($seller['status'] !== 'active') {
            json_error('This account is inactive.', 403);
        }
        foreach ($keys as $key) login_clear($key);

        $pdo = db();
        // Remove expired sessions so the table does not grow forever.
        $pdo->prepare("DELETE FROM seller_tokens WHERE expires_at <= NOW()")->execute();

        $token = generate_token();
        // Expiry is worked out by the database clock, the same clock that checks it.
        $stmt = $pdo->prepare("INSERT INTO seller_tokens (token, seller_id, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL " . TOKEN_TTL_DAYS . " DAY))");
        $stmt->execute([token_hash($token), $seller['id']]);
        $expiresAt = $pdo->query("SELECT DATE_ADD(NOW(), INTERVAL " . TOKEN_TTL_DAYS . " DAY)")->fetchColumn();

        $stmt = $pdo->prepare("UPDATE sellers SET last_login_at = NOW() WHERE id = ?");
        $stmt->execute([$seller['id']]);

        unset($seller['password_hash']);
        json_response([
            'token' => $token,
            'expires_at' => $expiresAt,
            'user' => $seller,
        ]);
    }

    if ($action === 'logout' && $method === 'POST') {
        $token = bearer_token();
        if ($token) {
            $stmt = db()->prepare("DELETE FROM seller_tokens WHERE token = ?");
            $stmt->execute([token_hash($token)]);
        }
        json_response(['success' => true]);
    }

    if ($action === 'session' && $method === 'GET') {
        $seller = current_seller();
        json_response(['user' => $seller]);
    }
} catch (Throwable $e) {
    server_error($e);
}

json_error('Unknown action.', 404);
