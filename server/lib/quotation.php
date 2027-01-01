<?php
// Pure quotation helpers (no database), so they can be tested on their own.

function money_round($value): float
{
    return round((float)$value + 0.0, 2);
}

function fmt_money($value): string
{
    return number_format(money_round($value), 2);
}

function is_valid_email(?string $email): bool
{
    return $email !== null && $email !== '' && filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
}

// Reads a number sent by the browser. Returns null when it is not a number.
function to_number($value): ?float
{
    if (is_int($value) || is_float($value)) return (float)$value;
    if (is_string($value) && is_numeric(trim($value))) return (float)trim($value);
    return null;
}

// Checks the items sent by the browser and works out every amount on the
// server, so stored and emailed totals always match the lines.
// Returns [items, subtotal, grandTotal] or [null, error message].
function normalize_quotation_items($items): array
{
    if (!is_array($items) || count($items) === 0) return [null, 'At least one item is required.'];
    if (count($items) > 200) return [null, 'A quotation can have at most 200 items.'];

    $clean = [];
    $total = 0.0;
    foreach (array_values($items) as $i => $item) {
        $line = $i + 1;
        if (!is_array($item)) return [null, "Item $line is not valid."];

        $name = $item['item_name'] ?? '';
        if (!is_string($name) || trim($name) === '') return [null, "Item $line needs a name."];
        $name = trim($name);
        if (mb_strlen($name) > 255) return [null, "Item $line name is too long."];

        $original = $item['original_item_name'] ?? null;
        $original = is_string($original) && trim($original) !== '' ? mb_substr(trim($original), 0, 255) : null;

        $assetId = $item['asset_id'] ?? null;
        $assetId = is_string($assetId) && preg_match('/^[A-Za-z0-9]{1,64}$/', $assetId) ? $assetId : null;

        $qty = to_number($item['quantity'] ?? null);
        if ($qty === null || $qty <= 0 || $qty > 100000) return [null, "Item $line needs a quantity above 0."];
        $qty = round($qty, 2);

        $price = to_number($item['unit_price'] ?? null);
        if ($price === null || $price < 0 || $price > 10000000) return [null, "Item $line needs a price of 0 or more."];
        $price = money_round($price);

        $subtotal = money_round($qty * $price);
        $total += $subtotal;

        $clean[] = [
            'asset_id' => $assetId,
            'item_name' => $name,
            'original_item_name' => $original,
            'quantity' => $qty,
            'unit_price' => $price,
            'subtotal' => $subtotal,
        ];
    }
    $total = money_round($total);
    return [$clean, $total, $total];
}

// Reference from the company counter, e.g. 42 -> QT-00000042.
function quotation_reference($number): string
{
    return 'QT-' . str_pad((string)(int)$number, 8, '0', STR_PAD_LEFT);
}

// If the search text is a date ("Dec 31, 2026", "31/12/2026", "2026-12-31"),
// returns it as Y-m-d; otherwise null.
function search_date(string $q): ?string
{
    $q = trim($q);
    if (!preg_match('/\d/', $q) || strlen($q) < 6) return null;
    if (preg_match('/^QT-/i', $q)) return null;
    if (preg_match('/^(\d{1,2})[\/.](\d{1,2})[\/.](\d{4})$/', $q, $m)) {
        // Day first is ambiguous; treat 12/31/2026 (US) first, then 31/12/2026.
        if (checkdate((int)$m[1], (int)$m[2], (int)$m[3])) return sprintf('%04d-%02d-%02d', $m[3], $m[1], $m[2]);
        if (checkdate((int)$m[2], (int)$m[1], (int)$m[3])) return sprintf('%04d-%02d-%02d', $m[3], $m[2], $m[1]);
        return null;
    }
    $d = DateTime::createFromFormat('!Y-m-d', $q)
        ?: DateTime::createFromFormat('!M j, Y', $q)
        ?: DateTime::createFromFormat('!M j Y', $q)
        ?: DateTime::createFromFormat('!F j, Y', $q)
        ?: DateTime::createFromFormat('!j M Y', $q);
    return $d ? $d->format('Y-m-d') : null;
}

function h($value): string
{
    return htmlspecialchars((string)$value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function build_quotation_email_html(array $q, array $items, string $currency, string $replyTo): string
{
    usort($items, function ($a, $b) { return ($a['sort_order'] ?? 0) <=> ($b['sort_order'] ?? 0); });

    $cur = h($currency);
    $rows = '';
    foreach ($items as $item) {
        $qty = (float)$item['quantity'];
        $qtyText = floor($qty) == $qty ? (string)(int)$qty : rtrim(rtrim(number_format($qty, 2), '0'), '.');
        $rows .= '
    <tr>
      <td style="padding:10px 16px;border-bottom:1px solid #f1f3f5;font-size:14px;color:#333;">' . h($item['item_name']) . '</td>
      <td style="padding:10px 16px;border-bottom:1px solid #f1f3f5;text-align:center;font-size:14px;color:#333;">' . h($qtyText) . '</td>
      <td style="padding:10px 16px;border-bottom:1px solid #f1f3f5;text-align:right;font-size:14px;color:#333;">' . fmt_money($item['unit_price']) . '</td>
      <td style="padding:10px 16px;border-bottom:1px solid #f1f3f5;text-align:right;font-size:14px;font-weight:600;color:#1a1a2e;">' . fmt_money($item['subtotal']) . '</td>
    </tr>';
    }

    $reference = h($q['reference'] ?? '');
    $customerName = h(($q['customer_name'] ?? '') !== '' && $q['customer_name'] !== null ? $q['customer_name'] : 'Valued Customer');
    try {
        $createdDate = h((new DateTime((string)($q['created_at'] ?? 'now')))->format('F j, Y'));
    } catch (Exception $e) {
        $createdDate = '';
    }
    $customerEmailRow = !empty($q['customer_email'])
        ? '<div style="font-size:14px;color:#6c757d;">' . h($q['customer_email']) . '</div>'
        : '';
    $subtotal = fmt_money($q['subtotal'] ?? 0);
    $grandTotal = fmt_money($q['grand_total'] ?? 0);
    $replyLine = $replyTo !== ''
        ? 'Questions? Reply to this email, write to <a href="mailto:' . h($replyTo) . '" style="color:#1a1a2e;">' . h($replyTo) . '</a> or visit partytheme.lk'
        : 'Questions? Reply to this email or visit partytheme.lk';

    return <<<HTML
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1.0">
  <title>Quotation {$reference}</title>
</head>
<body style="margin:0;padding:0;background:#f8f9fa;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8f9fa;padding:32px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.08);">

        <tr><td style="background:#1a1a2e;padding:32px 40px;text-align:center;">
          <div style="font-size:22px;font-weight:700;color:#fff;">Chasing Dreams Events</div>
          <div style="font-size:13px;color:#4ECDC4;margin-top:4px;">Westchester County, NY</div>
        </td></tr>

        <tr><td style="padding:32px 40px 0;">
          <table width="100%" cellpadding="0" cellspacing="0">
            <tr>
              <td>
                <div style="font-size:11px;font-weight:600;color:#6c757d;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:6px;">Quotation</div>
                <div style="font-family:'Courier New',monospace;font-size:24px;font-weight:700;color:#1a1a2e;">{$reference}</div>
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
              <th style="padding:10px 16px;text-align:right;font-size:11px;font-weight:600;color:#6c757d;text-transform:uppercase;">Unit Price ({$cur})</th>
              <th style="padding:10px 16px;text-align:right;font-size:11px;font-weight:600;color:#6c757d;text-transform:uppercase;">Subtotal ({$cur})</th>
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
                  <td style="padding:4px 0;font-size:14px;color:#1a1a2e;text-align:right;">{$cur} {$subtotal}</td>
                </tr>
                <tr>
                  <td style="padding:12px 0 4px;font-size:16px;font-weight:700;color:#1a1a2e;border-top:2px solid #f1f3f5;">Grand Total</td>
                  <td style="padding:12px 0 4px;font-size:16px;font-weight:700;color:#1a1a2e;text-align:right;border-top:2px solid #f1f3f5;">{$cur} {$grandTotal}</td>
                </tr>
              </table>
            </td></tr>
          </table>
        </td></tr>

        <tr><td style="padding:32px 40px;text-align:center;border-top:1px solid #f1f3f5;">
          <div style="font-size:13px;color:#6c757d;">Thank you for considering Chasing Dreams Events.</div>
          <div style="font-size:13px;color:#6c757d;margin-top:4px;">{$replyLine}</div>
        </td></tr>

      </table>
    </td></tr>
  </table>
</body>
</html>
HTML;
}
