<?php
// Proxies the Cloudinary Admin API so the browser never holds the API secret.
// Public catalogue actions (folders, products, product, search) are cached
// for a few minutes; the raw asset listing is for logged-in sellers only.
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/lib/auth.php';
require_once __DIR__ . '/lib/cloudinary.php';

send_cors_headers();

const CATALOGUE_CACHE_SECONDS = 300;
const MAX_FOLDER_PAGES = 10;     // 10 pages x 100 = up to 1,000 products per folder
const MAX_SEARCH_RESULTS = 100;

$action = query_string('action', 40);

if (CLOUDINARY_CLOUD_NAME === '' || CLOUDINARY_API_KEY === '' || CLOUDINARY_API_SECRET === '') {
    error_log('Cloudinary settings are missing (see server/config.local.example.php).');
    json_error('The product catalogue is unavailable right now.', 503);
}

$auth = 'Basic ' . base64_encode(CLOUDINARY_API_KEY . ':' . CLOUDINARY_API_SECRET);
$base = 'https://api.cloudinary.com/v1_1/' . rawurlencode(CLOUDINARY_CLOUD_NAME);

// Calls Cloudinary and returns the decoded reply, or stops with an error.
function cloudinary_call(string $url, string $auth): array
{
    [$body, $status, $error] = http_request($url, [CURLOPT_HTTPHEADER => ["Authorization: $auth"]]);
    if ($error !== '' || $status === 0) {
        error_log("Cloudinary request failed: $error");
        json_error('The product catalogue could not be reached.', 502);
    }
    $data = json_decode($body, true);
    if (!is_array($data)) {
        error_log("Cloudinary returned a non-JSON reply (HTTP $status).");
        json_error('The product catalogue sent an unexpected reply.', 502);
    }
    if ($status < 200 || $status >= 300) {
        error_log("Cloudinary HTTP $status: " . substr($body, 0, 500));
        json_error('The product catalogue could not be loaded.', $status === 404 ? 404 : 502);
    }
    return $data;
}

function cache_path(string $key): string
{
    return sys_get_temp_dir() . '/pt_catalogue_' . hash('sha256', CLOUDINARY_CLOUD_NAME . '|' . $key) . '.json';
}

function cache_get(string $key): ?array
{
    $path = cache_path($key);
    if (!is_file($path) || filemtime($path) < time() - CATALOGUE_CACHE_SECONDS) return null;
    $data = json_decode((string)@file_get_contents($path), true);
    return is_array($data) ? $data : null;
}

function cache_put(string $key, array $data): void
{
    $path = cache_path($key);
    $tmp = $path . '.' . bin2hex(random_bytes(4));
    if (@file_put_contents($tmp, json_encode($data)) !== false) @rename($tmp, $path);
}

function send_catalogue(array $data): void
{
    header('Cache-Control: public, max-age=' . CATALOGUE_CACHE_SECONDS);
    json_response($data);
}

// Lists every asset in a folder, following Cloudinary's next_cursor pages.
function folder_resources(string $base, string $auth, string $folder, bool $withTags): array
{
    $resources = [];
    $cursor = null;
    for ($page = 0; $page < MAX_FOLDER_PAGES; $page++) {
        $params = [
            'asset_folder' => $folder,
            'max_results' => 100,
            'metadata' => 'true',
        ];
        if ($withTags) $params['tags'] = 'true';
        if ($cursor) $params['next_cursor'] = $cursor;
        $data = cloudinary_call("$base/resources/by_asset_folder?" . http_build_query($params), $auth);
        foreach (($data['resources'] ?? []) as $r) $resources[] = $r;
        $cursor = $data['next_cursor'] ?? null;
        if (!$cursor) break;
    }
    return $resources;
}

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
