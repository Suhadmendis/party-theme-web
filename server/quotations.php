<?php
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/lib/auth.php';
require_once __DIR__ . '/lib/uuid.php';
require_once __DIR__ . '/lib/quotation.php';

send_cors_headers();

$action = query_string('action', 20);
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

// A retried save with the same request_id returns the first result instead of
// making a second quotation. Kept for a day in the server's temp folder.
function idempotency_path(string $sellerId, string $requestId): string
{
    return sys_get_temp_dir() . '/pt_qt_request_' . hash('sha256', $sellerId . '|' . $requestId) . '.json';
}

function idempotent_result(string $sellerId, ?string $requestId): ?array
{
    if (!$requestId) return null;
    $path = idempotency_path($sellerId, $requestId);
    if (!is_file($path) || filemtime($path) < time() - 86400) return null;
    $data = json_decode((string)@file_get_contents($path), true);
    return is_array($data) ? $data : null;
}

function remember_result(string $sellerId, ?string $requestId, array $result): void
{
    if (!$requestId) return;
    @file_put_contents(idempotency_path($sellerId, $requestId), json_encode($result), LOCK_EX);
}

try {
    $pdo = db();

    // ── Create ───────────────────────────────────────────────────────────
    if ($action === 'create' && $method === 'POST') {
        $seller = require_seller();
        $body = read_json_body();

        $requestId = body_string($body, 'request_id', 64);
        if ($requestId !== null && !preg_match('/^[A-Za-z0-9-]{8,64}$/', $requestId)) {
            json_error('request_id is not valid.', 400);
        }
        $previous = idempotent_result($seller['id'], $requestId);
        if ($previous) json_response($previous);

        $customerName = body_string($body, 'customer_name', 255);
        $customerEmail = body_string($body, 'customer_email', 254);
        if ($customerName === '') $customerName = null;
        if ($customerEmail === '') $customerEmail = null;
        if ($customerEmail !== null && !is_valid_email($customerEmail)) {
            json_error('The customer email address is not valid.', 400);
        }
        $clonedFrom = body_string($body, 'cloned_from', 20);
        if ($clonedFrom === '') $clonedFrom = null;

        [$items, $subtotal, $grandTotal] = array_pad(normalize_quotation_items($body['items'] ?? null), 3, null);
        if ($items === null) json_error($subtotal, 400);

        $pdo->beginTransaction();
        try {
            // Atomically bump and read the quotation number. COALESCE keeps a
            // missing counter from producing QT-00000000 every time.
            $pdo->prepare("UPDATE company SET latest_quotation_number = COALESCE(latest_quotation_number, 0) + 1 WHERE id = 1")
                ->execute();
            $nextNum = $pdo->query("SELECT latest_quotation_number FROM company WHERE id = 1")->fetchColumn();
            if ($nextNum === false || $nextNum === null) {
                throw new RuntimeException('Company record not found: cannot generate quotation reference');
            }
            $reference = quotation_reference($nextNum);

            $dup = $pdo->prepare("SELECT COUNT(*) FROM quotations WHERE reference = ?");
            $dup->execute([$reference]);
            if ((int)$dup->fetchColumn() > 0) {
                throw new RuntimeException("Quotation reference $reference already exists");
            }

            $quotationId = uuid_v4();
            $stmt = $pdo->prepare("
                INSERT INTO quotations
                    (id, seller_id, customer_name, customer_email, item_count, subtotal, grand_total, status, created_at, updated_at, reference, cloned_from)
                VALUES (?, ?, ?, ?, ?, ?, ?, 'saved', NOW(), NOW(), ?, ?)
            ");
            $stmt->execute([
                $quotationId, $seller['id'], $customerName, $customerEmail,
                count($items), $subtotal, $grandTotal, $reference, $clonedFrom,
            ]);

            $itemStmt = $pdo->prepare("
                INSERT INTO quotation_items
                    (id, quotation_id, asset_id, item_name, original_item_name, quantity, unit_price, subtotal, sort_order, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
            ");
            foreach ($items as $idx => $item) {
                $itemStmt->execute([
                    uuid_v4(), $quotationId, $item['asset_id'], $item['item_name'], $item['original_item_name'],
                    $item['quantity'], $item['unit_price'], $item['subtotal'], $idx,
                ]);
            }

            $pdo->commit();
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            server_error($e, 'The quotation could not be saved. Please try again.');
        }

        $result = ['id' => $quotationId, 'reference' => $reference, 'subtotal' => $subtotal, 'grand_total' => $grandTotal];
        remember_result($seller['id'], $requestId, $result);
        json_response($result);
    }

    // ── Get one (with items and email history) ──────────────────────────
    if ($action === 'get' && $method === 'GET') {
        $seller = require_seller();
        $id = query_string('id', 36);
        if ($id === '') json_error('id is required.', 400);

        $stmt = $pdo->prepare("SELECT * FROM quotations WHERE id = ? AND seller_id = ?");
        $stmt->execute([$id, $seller['id']]);
        $quotation = $stmt->fetch();
        if (!$quotation) json_error('Quotation not found.', 404);

        $stmt = $pdo->prepare("SELECT * FROM quotation_items WHERE quotation_id = ? ORDER BY sort_order");
        $stmt->execute([$id]);
        $items = $stmt->fetchAll();

        $stmt = $pdo->prepare("SELECT * FROM quotation_emails WHERE quotation_id = ? ORDER BY sent_at DESC");
        $stmt->execute([$id]);
        $emails = $stmt->fetchAll();

        json_response(['quotation' => $quotation, 'items' => $items, 'emails' => $emails, 'currency' => CURRENCY_CODE]);
    }

    // ── Add or change the customer email on a saved quotation ───────────
    if ($action === 'set_email' && $method === 'POST') {
        $seller = require_seller();
        $body = read_json_body();
        $id = body_string($body, 'id', 36) ?? '';
        $email = body_string($body, 'customer_email', 254) ?? '';
        if ($id === '') json_error('id is required.', 400);
        if (!is_valid_email($email)) json_error('The customer email address is not valid.', 400);

        $stmt = $pdo->prepare("UPDATE quotations SET customer_email = ?, updated_at = NOW() WHERE id = ? AND seller_id = ?");
        $stmt->execute([$email, $id, $seller['id']]);
        $check = $pdo->prepare("SELECT id FROM quotations WHERE id = ? AND seller_id = ?");
        $check->execute([$id, $seller['id']]);
        if (!$check->fetch()) json_error('Quotation not found.', 404);
        json_response(['success' => true, 'customer_email' => $email]);
    }

    // ── Search (own quotations only) ─────────────────────────────────────
    if ($action === 'search' && $method === 'GET') {
        $seller = require_seller();
        $q = query_string('q', 100);
        if ($q === '') json_response([]);

        $like = '%' . addcslashes($q, '%_\\') . '%';
        $date = search_date($q) ?? '0000-00-00';
        $stmt = $pdo->prepare("
            SELECT id, reference, customer_name, customer_email, grand_total, created_at, status, last_sent_at, last_sent_to
            FROM quotations
            WHERE seller_id = ?
              AND (
                reference LIKE ? OR
                customer_name LIKE ? OR
                customer_email LIKE ? OR
                CAST(created_at AS CHAR) LIKE ? OR
                DATE(created_at) = ?
              )
            ORDER BY created_at DESC
            LIMIT 20
        ");
        $stmt->execute([$seller['id'], $like, $like, $like, $like, $date]);
        json_response($stmt->fetchAll());
    }

    // ── Email history only (used after sending) ─────────────────────────
    if ($action === 'emails' && $method === 'GET') {
        $seller = require_seller();
        $id = query_string('quotation_id', 36);
        if ($id === '') json_error('quotation_id is required.', 400);

        $stmt = $pdo->prepare("SELECT id FROM quotations WHERE id = ? AND seller_id = ?");
        $stmt->execute([$id, $seller['id']]);
        if (!$stmt->fetch()) json_error('Quotation not found.', 404);

        $stmt = $pdo->prepare("SELECT * FROM quotation_emails WHERE quotation_id = ? ORDER BY sent_at DESC");
        $stmt->execute([$id]);
        json_response($stmt->fetchAll());
    }
} catch (Throwable $e) {
    server_error($e);
}

json_error('Unknown action.', 404);
