<?php
// Emails a saved quotation to its customer through Resend.
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/lib/auth.php';
require_once __DIR__ . '/lib/uuid.php';
require_once __DIR__ . '/lib/quotation.php';

send_cors_headers();

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') json_error('Method not allowed.', 405);

try {
    $seller = require_seller();
    $body = read_json_body();
    $quotationId = body_string($body, 'quotation_id', 36) ?? '';
    if ($quotationId === '') json_error('quotation_id is required.', 400);

    $pdo = db();

    $stmt = $pdo->prepare("SELECT * FROM quotations WHERE id = ? AND seller_id = ?");
    $stmt->execute([$quotationId, $seller['id']]);
    $quotation = $stmt->fetch();
    if (!$quotation) json_error('Quotation not found.', 404);

    $toEmail = $quotation['customer_email'];
    if (!is_valid_email($toEmail)) json_error('This quotation has no valid customer email address.', 400);

    $stmt = $pdo->prepare("SELECT * FROM quotation_items WHERE quotation_id = ? ORDER BY sort_order");
    $stmt->execute([$quotationId]);
    $items = $stmt->fetchAll();
} catch (Throwable $e) {
    server_error($e);
}

if (RESEND_API_KEY === '') {
    error_log('RESEND_API_KEY is not set (see server/config.local.example.php).');
    json_error('Email sending is not set up yet. Please contact the site owner.', 503);
}

$replyTo = REPLY_TO_EMAIL !== '' ? REPLY_TO_EMAIL : FROM_EMAIL;
$html = build_quotation_email_html($quotation, $items, CURRENCY_CODE, $replyTo);

$payload = [
    'from' => FROM_NAME . ' <' . FROM_EMAIL . '>',
    'to' => $toEmail,
    'reply_to' => $replyTo,
    'subject' => 'Your Quotation ' . $quotation['reference'] . ' from ' . FROM_NAME,
    'html' => $html,
];

[$responseBody, $httpStatus, $curlError] = http_request('https://api.resend.com/emails', [
    CURLOPT_POST => true,
    CURLOPT_HTTPHEADER => [
        'Authorization: Bearer ' . RESEND_API_KEY,
        'Content-Type: application/json',
        // Resend ignores a repeated key, so a retried send is not delivered twice.
        'Idempotency-Key: quotation-' . $quotationId . '-' . gmdate('YmdHi'),
    ],
    CURLOPT_POSTFIELDS => json_encode($payload),
]);

$deliveryOk = $curlError === '' && $httpStatus >= 200 && $httpStatus < 300;
$errorMessage = null;
if (!$deliveryOk) {
    $errorMessage = $curlError !== ''
        ? 'Network error: ' . $curlError
        : 'HTTP ' . $httpStatus . ': ' . substr($responseBody, 0, 500);
    error_log('Quotation email failed: ' . $errorMessage);
}

// The email has already gone (or failed) at this point. A problem saving the
// history must not make a sent email look failed, or the seller sends twice.
$historySaved = true;
try {
    $stmt = $pdo->prepare("
        INSERT INTO quotation_emails (id, quotation_id, sent_to, status, error_message, sent_at)
        VALUES (?, ?, ?, ?, ?, NOW())
    ");
    $stmt->execute([uuid_v4(), $quotationId, $toEmail, $deliveryOk ? 'sent' : 'failed', $errorMessage]);
    if ($deliveryOk) {
        $stmt = $pdo->prepare("UPDATE quotations SET last_sent_at = NOW(), last_sent_to = ? WHERE id = ?");
        $stmt->execute([$toEmail, $quotationId]);
    }
} catch (Throwable $e) {
    error_log('Saving email history failed: ' . $e->getMessage());
    $historySaved = false;
}

if (!$deliveryOk) {
    $reason = $curlError !== ''
        ? 'the email service could not be reached'
        : 'the email service refused it';
    json_error("The email was not sent because $reason. Please try again shortly.", 502);
}

json_response([
    'success' => true,
    'quotation_id' => $quotationId,
    'reference' => $quotation['reference'],
    'sent_to' => $toEmail,
    'history_saved' => $historySaved,
]);
