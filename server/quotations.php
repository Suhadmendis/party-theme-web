<?php
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/lib/auth.php';
require_once __DIR__ . '/lib/uuid.php';

send_cors_headers();

$action = $_GET['action'] ?? '';
$pdo = db();

// ── Create ───────────────────────────────────────────────────────────────
if ($action === 'create' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $seller = require_seller();
    $body = read_json_body();

    $items = $body['items'] ?? [];
    if (!is_array($items) || count($items) === 0) {
        json_error('At least one item is required.', 400);
    }

    $pdo->beginTransaction();
    try {
        // Atomically bump + read the quotation number (mirrors the old
        // Postgres next_quotation_reference() RPC).
        $pdo->prepare("UPDATE company SET latest_quotation_number = latest_quotation_number + 1 WHERE id = 1")
            ->execute();
        $nextNum = $pdo->query("SELECT latest_quotation_number FROM company WHERE id = 1")->fetchColumn();
        if ($nextNum === false) throw new Exception('Company record not found — cannot generate quotation reference');
        $reference = 'QT-' . str_pad((string)$nextNum, 8, '0', STR_PAD_LEFT);

        $quotationId = uuid_v4();
        $stmt = $pdo->prepare("
            INSERT INTO quotations
                (id, seller_id, customer_name, customer_email, item_count, subtotal, grand_total, status, created_at, updated_at, reference, cloned_from)
            VALUES (?, ?, ?, ?, ?, ?, ?, 'saved', NOW(), NOW(), ?, ?)
        ");
        $stmt->execute([
            $quotationId,
            $seller['id'],
            $body['customer_name'] ?? null,
            $body['customer_email'] ?? null,
            count($items),
            (float)($body['subtotal'] ?? 0),
            (float)($body['grand_total'] ?? 0),
            $reference,
            $body['cloned_from'] ?? null,
        ]);

        $itemStmt = $pdo->prepare("
            INSERT INTO quotation_items
                (id, quotation_id, asset_id, item_name, original_item_name, quantity, unit_price, subtotal, sort_order, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
        ");
        foreach ($items as $idx => $item) {
            $itemStmt->execute([
                uuid_v4(),
                $quotationId,
                $item['asset_id'] ?? null,
                $item['item_name'] ?? 'Unnamed Item',
                $item['original_item_name'] ?? null,
                (float)($item['quantity'] ?? 1),
                (float)($item['unit_price'] ?? 0),
                (float)($item['subtotal'] ?? 0),
                $idx,
            ]);
        }

        $pdo->commit();
        json_response(['id' => $quotationId, 'reference' => $reference]);
    } catch (Exception $e) {
        $pdo->rollBack();
        json_error($e->getMessage(), 500);
    }
}

// ── Get one (with items + email history) ────────────────────────────────
if ($action === 'get' && $_SERVER['REQUEST_METHOD'] === 'GET') {
    $seller = require_seller();
    $id = $_GET['id'] ?? '';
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

    json_response(['quotation' => $quotation, 'items' => $items, 'emails' => $emails]);
}

// ── Search (own quotations only) ─────────────────────────────────────────
if ($action === 'search' && $_SERVER['REQUEST_METHOD'] === 'GET') {
    $seller = require_seller();
    $q = trim($_GET['q'] ?? '');
    if ($q === '') json_response([]);

    $like = '%' . $q . '%';
    $stmt = $pdo->prepare("
        SELECT id, reference, customer_name, customer_email, grand_total, created_at, status, last_sent_at, last_sent_to
        FROM quotations
        WHERE seller_id = ?
          AND (
            reference LIKE ? OR
            customer_name LIKE ? OR
            customer_email LIKE ? OR
            CAST(created_at AS CHAR) LIKE ?
          )
        ORDER BY created_at DESC
        LIMIT 10
    ");
    $stmt->execute([$seller['id'], $like, $like, $like, $like]);
    json_response($stmt->fetchAll());
}

// ── Email history only (used after sending) ─────────────────────────────
if ($action === 'emails' && $_SERVER['REQUEST_METHOD'] === 'GET') {
    $seller = require_seller();
    $id = $_GET['quotation_id'] ?? '';
    if ($id === '') json_error('quotation_id is required.', 400);

    // Ownership check via join, mirrors the old RLS policy.
    $stmt = $pdo->prepare("SELECT id FROM quotations WHERE id = ? AND seller_id = ?");
    $stmt->execute([$id, $seller['id']]);
    if (!$stmt->fetch()) json_error('Quotation not found.', 404);

    $stmt = $pdo->prepare("SELECT * FROM quotation_emails WHERE quotation_id = ? ORDER BY sent_at DESC");
    $stmt->execute([$id]);
    json_response($stmt->fetchAll());
}

json_error('Unknown action.', 404);
