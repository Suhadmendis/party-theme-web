<?php
// Sitemap of every public product page, built from the Cloudinary catalogue
// and cached for an hour. Listed in robots.txt next to sitemap.xml.
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/lib/cloudinary.php';

const SITEMAP_CACHE_SECONDS = 3600;
const SITE_ORIGIN = 'https://partytheme.lk';

$cached = cache_get('sitemap_products', SITEMAP_CACHE_SECONDS);
if ($cached !== null && isset($cached['urls'])) {
    $urls = $cached['urls'];
} else {
    [$auth, $base] = cloudinary_credentials();
    $folders = cloudinary_call("$base/folders?max_results=500", $auth)['folders'] ?? [];
    $resources = [];
    foreach ($folders as $f) {
        $name = $f['name'] ?? '';
        if ($name === '' || in_array($name, HIDDEN_FOLDERS, true)) continue;
        foreach (folder_resources($base, $auth, $name, false) as $r) $resources[] = $r;
    }
    $urls = sitemap_product_urls(SITE_ORIGIN, $resources);
    cache_put('sitemap_products', ['urls' => $urls]);
}

header('Content-Type: application/xml; charset=UTF-8');
header('Cache-Control: public, max-age=' . SITEMAP_CACHE_SECONDS);
echo sitemap_xml($urls);
