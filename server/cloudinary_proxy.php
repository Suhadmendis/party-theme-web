<?php
// Replaces the Supabase Edge Function supabase/functions/cloudinary-proxy.
// Proxies the Cloudinary Admin API so the browser never holds the API secret.
require_once __DIR__ . '/config.php';

send_cors_headers();

$cloudName = CLOUDINARY_CLOUD_NAME;
$apiKey    = CLOUDINARY_API_KEY;
$apiSecret = CLOUDINARY_API_SECRET;
$auth      = 'Basic ' . base64_encode($apiKey . ':' . $apiSecret);
$base      = "https://api.cloudinary.com/v1_1/$cloudName";

$action = $_GET['action'] ?? '';

function cloudinary_get(string $url, string $auth)
{
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER => ["Authorization: $auth"],
    ]);
    $body = curl_exec($ch);
    $status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    return [$body, $status];
}

if ($action === 'folders') {
    [$body, $status] = cloudinary_get("$base/folders", $auth);

} elseif ($action === 'products' || $action === 'raw_assets') {
    $folder = $_GET['folder'] ?? '';
    $withField = $action === 'raw_assets' ? 'metadata,tags' : 'metadata';
    $url = "$base/resources/by_asset_folder?asset_folder=" . urlencode($folder) . "&max_results=50&with_field=$withField";
    [$body, $status] = cloudinary_get($url, $auth);

} elseif ($action === 'product') {
    $assetId = $_GET['asset_id'] ?? '';
    $ch = curl_init("$base/resources/by_asset_ids");
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POST => true,
        CURLOPT_HTTPHEADER => ["Authorization: $auth", 'Content-Type: application/json'],
        CURLOPT_POSTFIELDS => json_encode(['asset_ids' => [$assetId]]),
    ]);
    $body = curl_exec($ch);
    $status = curl_getinfo($ch, CURLINFO_HTTP_CODE);

} elseif ($action === 'search') {
    $query = $_GET['query'] ?? '';
    $expression = "resource_type:image AND (metadata.name:{$query}* OR metadata.description:{$query}*)";
    $url = "$base/resources/search?expression=" . urlencode($expression) . "&with_field=metadata&max_results=10";
    [$body, $status] = cloudinary_get($url, $auth);

} else {
    json_error('Unknown action', 400);
}

http_response_code($status);
header('Content-Type: application/json');
echo $body;
