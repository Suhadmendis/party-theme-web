<?php
// Replaces the Supabase Edge Function supabase/functions/send-quotation.
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/lib/auth.php';

send_cors_headers();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') json_error('Method not allowed.', 405);

$seller = require_seller();
$body = read_json_body();
$quotationId = $body['quotation_id'] ?? '';
if ($quotationId === '') json_error('quotation_id is required.', 400);

$pdo = db();

$stmt = $pdo->prepare("SELECT * FROM quotations WHERE id = ? AND seller_id = ?");
$stmt->execute([$quotationId, $seller['id']]);
$quotation = $stmt->fetch();
if (!$quotation) json_error('Quotation not found.', 404);

$toEmail = $quotation['customer_email'];
if (!$toEmail) json_error('Quotation has no customer email address.', 400);

$stmt = $pdo->prepare("SELECT * FROM quotation_items WHERE quotation_id = ? ORDER BY sort_order");
$stmt->execute([$quotationId]);
$items = $stmt->fetchAll();

if (RESEND_API_KEY === '') {
    json_error('Email delivery is not configured (RESEND_API_KEY missing in server/config.php).', 500);
}

$html = build_email_html($quotation, $items);

$ch = curl_init('https://api.resend.com/emails');
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_POST => true,
    CURLOPT_HTTPHEADER => [
        'Authorization: Bearer ' . RESEND_API_KEY,
        'Content-Type: application/json',
    ],
    CURLOPT_POSTFIELDS => json_encode([
        'from' => FROM_NAME . ' <' . FROM_EMAIL . '>',
        'to' => $toEmail,
        'subject' => 'Your Quotation ' . $quotation['reference'] . ' — ' . FROM_NAME,
        'html' => $html,
    ]),
]);
$responseBody = curl_exec($ch);
$httpStatus = curl_getinfo($ch, CURLINFO_HTTP_CODE);

$deliveryOk = $httpStatus >= 200 && $httpStatus < 300;
$deliveryStatus = $deliveryOk ? 'sent' : 'failed';
$errorMessage = $deliveryOk ? null : $responseBody;

$stmt = $pdo->prepare("
    INSERT INTO quotation_emails (id, quotation_id, sent_to, status, error_message, sent_at)
    VALUES (?, ?, ?, ?, ?, NOW())
");
require_once __DIR__ . '/lib/uuid.php';
$stmt->execute([uuid_v4(), $quotationId, $toEmail, $deliveryStatus, $errorMessage]);

if (!$deliveryOk) {
    json_error('Email delivery failed: ' . $errorMessage, 502);
}

$stmt = $pdo->prepare("UPDATE quotations SET last_sent_at = NOW(), last_sent_to = ? WHERE id = ?");
$stmt->execute([$toEmail, $quotationId]);

json_response(['success' => true, 'reference' => $quotation['reference']]);

function fmt($val): string
{
    $n = (float)$val;
    return number_format($n, 2);
}

function build_email_html(array $q, array $items): string
{
    usort($items, function ($a, $b) { return $a['sort_order'] <=> $b['sort_order']; });

    $rows = '';
    foreach ($items as $item) {
        $rows .= '
    <tr>
      <td style="padding:10px 16px;border-bottom:1px solid #f1f3f5;font-size:14px;color:#333;">' . htmlspecialchars($item['item_name']) . '</td>
      <td style="padding:10px 16px;border-bottom:1px solid #f1f3f5;text-align:center;font-size:14px;color:#333;">' . htmlspecialchars($item['quantity']) . '</td>
      <td style="padding:10px 16px;border-bottom:1px solid #f1f3f5;text-align:right;font-size:14px;color:#333;">' . fmt($item['unit_price']) . '</td>
      <td style="padding:10px 16px;border-bottom:1px solid #f1f3f5;text-align:right;font-size:14px;font-weight:600;color:#1a1a2e;">' . fmt($item['subtotal']) . '</td>
    </tr>';
    }

    $customerName = $q['customer_name'] ?: 'Valued Customer';
    $createdDate = (new DateTime($q['created_at']))->format('F j, Y');
    $customerEmailRow = $q['customer_email']
        ? '<div style="font-size:14px;color:#6c757d;">' . htmlspecialchars($q['customer_email']) . '</div>'
        : '';

    return <<<HTML
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1.0">
  <title>Quotation {$q['reference']}</title>
</head>
<body style="margin:0;padding:0;background:#f8f9fa;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8f9fa;padding:32px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.08);">

        <tr><td style="background:#1a1a2e;padding:32px 40px;text-align:center;">
          <div style="font-size:22px;font-weight:700;color:#fff;">Chasing Dreams Events</div>
          <div style="font-size:13px;color:#4ECDC4;margin-top:4px;">Westchester County, NY</div>
        </td></tr>

        <tr><td style="padding:32px 40px 0;">
          <table width="100%" cellpadding="0" cellspacing="0">
            <tr>
              <td>
                <div style="font-size:11px;font-weight:600;color:#6c757d;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:6px;">Quotation</div>
                <div style="font-family:'Courier New',monospace;font-size:24px;font-weight:700;color:#1a1a2e;">{$q['reference']}</div>
              </td>
              <td style="text-align:right;vertical-align:top;">
                <div style="font-size:11px;font-weight:600;color:#6c757d;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:6px;">Date</div>
                <div style="font-size:14px;color:#1a1a2e;">{$createdDate}</div>
              </td>
            </tr>
          </table>
        </td></tr>

        <tr><td style="padding:24px 40px 0;">
          <div style="font-size:11px;font-weight:600;color:#6c757d;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:8px;">Prepared for</div>
          <div style="font-size:16px;font-weight:600;color:#1a1a2e;">{$customerName}</div>
          {$customerEmailRow}
        </td></tr>

        <tr><td style="padding:28px 40px 0;">
          <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #f1f3f5;border-radius:10px;overflow:hidden;">
            <thead><tr style="background:#f8f9fa;">
              <th style="padding:10px 16px;text-align:left;font-size:11px;font-weight:600;color:#6c757d;text-transform:uppercase;">Item</th>
              <th style="padding:10px 16px;text-align:center;font-size:11px;font-weight:600;color:#6c757d;text-transform:uppercase;">Qty</th>
              <th style="padding:10px 16px;text-align:right;font-size:11px;font-weight:600;color:#6c757d;text-transform:uppercase;">Unit Price</th>
              <th style="padding:10px 16px;text-align:right;font-size:11px;font-weight:600;color:#6c757d;text-transform:uppercase;">Subtotal</th>
            </tr></thead>
            <tbody>{$rows}</tbody>
          </table>
        </td></tr>

        <tr><td style="padding:20px 40px 0;">
          <table width="100%" cellpadding="0" cellspacing="0">
            <tr><td width="55%"></td><td>
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="padding:4px 0;font-size:14px;color:#6c757d;">Subtotal</td>
                  <td style="padding:4px 0;font-size:14px;color:#1a1a2e;text-align:right;">{$q['subtotal']}</td>
                </tr>
                <tr>
                  <td style="padding:12px 0 4px;font-size:16px;font-weight:700;color:#1a1a2e;border-top:2px solid #f1f3f5;">Grand Total</td>
                  <td style="padding:12px 0 4px;font-size:16px;font-weight:700;color:#1a1a2e;text-align:right;border-top:2px solid #f1f3f5;">{$q['grand_total']}</td>
                </tr>
              </table>
            </td></tr>
          </table>
        </td></tr>

        <tr><td style="padding:32px 40px;text-align:center;border-top:1px solid #f1f3f5;margin-top:28px;">
          <div style="font-size:13px;color:#6c757d;">Thank you for considering Chasing Dreams Events.</div>
          <div style="font-size:13px;color:#6c757d;margin-top:4px;">Questions? Reply to this email or visit partytheme.lk</div>
        </td></tr>

      </table>
    </td></tr>
  </table>
</body>
</html>
HTML;
}
