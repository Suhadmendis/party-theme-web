<?php
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/lib/auth.php';

send_cors_headers();

$action = $_GET['action'] ?? '';

if ($action === 'login' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $body = read_json_body();
    $email = trim($body['email'] ?? '');
    $password = (string)($body['password'] ?? '');
    if ($email === '' || $password === '') {
        json_error('Email and password are required.', 400);
    }

    $stmt = db()->prepare("SELECT id, name, username, email, password_hash, role, status FROM sellers WHERE email = ?");
    $stmt->execute([$email]);
    $seller = $stmt->fetch();

    if (!$seller || !$seller['password_hash'] || !password_verify($password, $seller['password_hash'])) {
        json_error('Invalid email or password.', 401);
    }
    if ($seller['status'] !== 'active') {
        json_error('This account is inactive.', 403);
    }

    $token = generate_token();
    $expiresAt = (new DateTime())->modify('+' . TOKEN_TTL_DAYS . ' days')->format('Y-m-d H:i:s');

    $stmt = db()->prepare("INSERT INTO seller_tokens (token, seller_id, expires_at) VALUES (?, ?, ?)");
    $stmt->execute([$token, $seller['id'], $expiresAt]);

    $stmt = db()->prepare("UPDATE sellers SET last_login_at = NOW() WHERE id = ?");
    $stmt->execute([$seller['id']]);

    unset($seller['password_hash']);
    json_response([
        'token' => $token,
        'expires_at' => $expiresAt,
        'user' => $seller,
    ]);
}

if ($action === 'logout' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $token = bearer_token();
    if ($token) {
        $stmt = db()->prepare("DELETE FROM seller_tokens WHERE token = ?");
        $stmt->execute([$token]);
    }
    json_response(['success' => true]);
}

if ($action === 'session' && $_SERVER['REQUEST_METHOD'] === 'GET') {
    $seller = current_seller();
    json_response(['user' => $seller]);
}

json_error('Unknown action.', 404);
