<?php
// Proxies the Cloudinary Admin API so the browser never holds the API secret.
// Public catalogue actions (folders, products, product, search) are cached
// for a few minutes; the raw asset listing is for logged-in sellers only.
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/lib/auth.php';
require_once __DIR__ . '/lib/cloudinary.php';

send_cors_headers();

const MAX_SEARCH_RESULTS = 100;

$action = query_string('action', 40);

[$auth, $base] = cloudinary_credentials();

if ($action === 'folders') {
    $data = cache_get('folders');
    if ($data === null) {
        $data = cloudinary_call("$base/folders?max_results=500", $auth);
        cache_put('folders', $data);
    }
    send_catalogue($data);

} elseif ($action === 'products') {
    $folder = query_string('folder', 200);
    if ($folder === '') json_error('folder is required.', 400);
    $key = 'products|' . $folder;
    $data = cache_get($key);
    if ($data === null) {
        $data = ['resources' => folder_resources($base, $auth, $folder, false)];
        cache_put($key, $data);
    }
    send_catalogue($data);

} elseif ($action === 'raw_assets') {
    require_seller();
    $folder = query_string('folder', 200);
    if ($folder === '') json_error('folder is required.', 400);
    json_response(['resources' => folder_resources($base, $auth, $folder, true)]);

} elseif ($action === 'product') {
    $assetId = query_string('asset_id', 64);
    if (!preg_match('/^[A-Za-z0-9]+$/', $assetId)) json_error('asset_id is not valid.', 400);
    $key = 'product|' . $assetId;
    $data = cache_get($key);
    if ($data === null) {
        $params = http_build_query(['asset_ids' => [$assetId], 'metadata' => 'true']);
        $data = cloudinary_call("$base/resources/by_asset_ids?$params", $auth);
        cache_put($key, $data);
    }
    if (empty($data['resources'])) json_error('Product not found.', 404);
    send_catalogue($data);

} elseif ($action === 'search') {
    $query = query_string('query', 100);
    if ($query === '') send_catalogue(['resources' => []]);
    $limit = (int)($_GET['limit'] ?? 10);
    $limit = max(1, min(MAX_SEARCH_RESULTS, $limit));
    $key = 'search|' . $limit . '|' . mb_strtolower($query);
    $data = cache_get($key);
    if ($data === null) {
        $params = http_build_query([
            'expression' => cloudinary_search_expression($query),
            'with_field' => 'metadata',
            'max_results' => $limit,
        ]);
        $data = cloudinary_call("$base/resources/search?$params", $auth);
        cache_put($key, $data);
    }
    send_catalogue($data);

} else {
    json_error('Unknown action.', 400);
}
