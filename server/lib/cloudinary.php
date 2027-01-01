<?php
// Helpers for talking to the Cloudinary Admin API.

// Escapes a user's text for use inside a Cloudinary search expression.
// Without this, characters such as spaces, quotes or brackets change the
// filter or break the search.
function cloudinary_escape_term(string $text): string
{
    $text = trim(preg_replace('/\s+/u', ' ', $text));
    return preg_replace('/([\\\\!(){}\[\]*^~?:=&<>"\'\s\/+\-|])/u', '\\\\$1', $text);
}

// Drops a plural "s" from each word. The search matches word beginnings, so
// "backdrop" then finds both "backdrop" and "backdrops".
function singular_words(string $text): string
{
    return preg_replace('/(?<=\pL{2}[^sS\s])[sS](?=\s|$)/u', '', trim($text));
}

function cloudinary_search_expression(string $query): string
{
    $term = cloudinary_escape_term(singular_words($query));
    return "resource_type:image AND (metadata.name:{$term}* OR metadata.description:{$term}*)";
}

const CATALOGUE_CACHE_SECONDS = 300;
const MAX_FOLDER_PAGES = 10;     // 10 pages x 100 = up to 1,000 products per folder
// Folders with internal files (logos and branding), never shown as products.
const HIDDEN_FOLDERS = ['My Brand'];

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

function cache_get(string $key, int $maxAge = CATALOGUE_CACHE_SECONDS): ?array
{
    $path = cache_path($key);
    if (!is_file($path) || filemtime($path) < time() - $maxAge) return null;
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


// [auth header, API base URL], or stops with 503 when settings are missing.
function cloudinary_credentials(): array
{
    if (CLOUDINARY_CLOUD_NAME === '' || CLOUDINARY_API_KEY === '' || CLOUDINARY_API_SECRET === '') {
        error_log('Cloudinary settings are missing (see server/config.local.example.php).');
        json_error('The product catalogue is unavailable right now.', 503);
    }
    return [
        'Basic ' . base64_encode(CLOUDINARY_API_KEY . ':' . CLOUDINARY_API_SECRET),
        'https://api.cloudinary.com/v1_1/' . rawurlencode(CLOUDINARY_CLOUD_NAME),
    ];
}

// Product page addresses for the sitemap.
function sitemap_product_urls(string $siteOrigin, array $resources): array
{
    $urls = [];
    foreach ($resources as $r) {
        $id = $r['asset_id'] ?? '';
        if (!is_string($id) || !preg_match('/^[A-Za-z0-9]+$/', $id)) continue;
        if (in_array($r['asset_folder'] ?? '', HIDDEN_FOLDERS, true)) continue;
        $urls[$id] = rtrim($siteOrigin, '/') . '/product.html?asset_id=' . $id;
    }
    return array_values($urls);
}

function sitemap_xml(array $urls): string
{
    $xml = '<?xml version="1.0" encoding="UTF-8"?>' . "\n"
        . '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n";
    foreach ($urls as $u) {
        $xml .= '  <url><loc>' . htmlspecialchars($u, ENT_XML1 | ENT_QUOTES, 'UTF-8') . "</loc><changefreq>weekly</changefreq></url>\n";
    }
    return $xml . "</urlset>\n";
}
