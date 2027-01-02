<?php
// Serves product.html?asset_id=... with that product's title, description,
// canonical and share image already in the page (see .htaccess).
// If the catalogue cannot be reached, the plain page is sent with its own
// canonical, and product.js fills in the rest as before.
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/lib/cloudinary.php';
require_once __DIR__ . '/lib/product_page.php';

$html = (string)file_get_contents(dirname(__DIR__) . '/product.html');
header('Content-Type: text/html; charset=UTF-8');
header('Cache-Control: public, max-age=' . CATALOGUE_CACHE_SECONDS);

$assetId = is_string($_GET['asset_id'] ?? null) ? $_GET['asset_id'] : '';
if (!preg_match('/^[A-Za-z0-9]{1,64}$/', $assetId)) {
    echo $html;
    exit;
}

$data = cache_get('product|' . $assetId);
if ($data === null && CLOUDINARY_CLOUD_NAME !== '' && CLOUDINARY_API_KEY !== '' && CLOUDINARY_API_SECRET !== '') {
    $auth = 'Basic ' . base64_encode(CLOUDINARY_API_KEY . ':' . CLOUDINARY_API_SECRET);
    $base = 'https://api.cloudinary.com/v1_1/' . rawurlencode(CLOUDINARY_CLOUD_NAME);
    $params = http_build_query(['asset_ids' => [$assetId], 'metadata' => 'true']);
    [$body, $status] = http_request("$base/resources/by_asset_ids?$params", [CURLOPT_HTTPHEADER => ["Authorization: $auth"]]);
    $reply = json_decode($body, true);
    if ($status >= 200 && $status < 300 && is_array($reply)) {
        $data = $reply;
        cache_put('product|' . $assetId, $data);
    }
}

$resource = is_array($data) ? ($data['resources'][0] ?? null) : null;
if (is_array($data) && (!is_array($resource) || in_array($resource['asset_folder'] ?? '', HIDDEN_FOLDERS, true))) {
    http_response_code(404);
    echo product_page_html($html, ['noindex' => true]);
} elseif (is_array($resource)) {
    echo product_page_html($html, product_page_meta($resource));
} else {
    echo product_page_html($html, ['url' => product_page_url($assetId)]);
}
