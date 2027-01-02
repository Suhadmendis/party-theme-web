<?php
// Builds the product page's title, description and canonical on the server,
// so search engines see each product's own details before any script runs.
// Mirrors productTitle() and productDescription() in _js/pages/product.js.

const PRODUCT_SITE_ORIGIN = 'https://partytheme.lk';

function product_page_url(string $assetId): string
{
    return PRODUCT_SITE_ORIGIN . '/product.html?asset_id=' . rawurlencode($assetId);
}

// [title, description, url, image] for one Cloudinary resource.
function product_page_meta(array $resource): array
{
    $meta = is_array($resource['metadata'] ?? null) ? $resource['metadata'] : [];
    $name = trim((string)($meta['name'] ?? ''));
    if ($name === '') $name = trim((string)($resource['display_name'] ?? ''));
    $descName = $name !== '' ? $name : 'party decor';
    $detail = trim((string)($meta['description'] ?? ''));
    $extra = '';
    if ($detail !== '' && mb_strtolower($detail) !== mb_strtolower($descName)) {
        $extra = ' ' . preg_replace('/\.?$/u', '.', $detail, 1);
    }
    $text = 'Rent ' . $descName . ' in Colombo from Party Theme.' . $extra . ' Check your date on WhatsApp.';
    if (mb_strlen($text) > 155) {
        $text = preg_replace('/\s+\S*$/u', '', mb_substr($text, 0, 154));
        $text = preg_replace('/[,.;:]$/u', '', $text) . '…';
    }
    $image = (string)($resource['secure_url'] ?? '');
    if ($image !== '' && strpos($image, '/image/upload/') !== false) {
        $image = str_replace('/image/upload/', '/image/upload/f_auto,q_auto,c_limit,w_1400/', $image);
    }
    return [
        'title' => ($name !== '' ? $name : 'Party Decor') . ' for Rent in Colombo | Party Theme',
        'description' => $text,
        'url' => product_page_url((string)($resource['asset_id'] ?? '')),
        'image' => $image,
    ];
}

// Puts the given values into product.html's head. Keys left out keep the page's own value.
// With 'noindex' => true, adds a robots noindex tag (for a product that does not exist).
function product_page_html(string $html, array $meta): string
{
    $e = fn($v) => htmlspecialchars((string)$v, ENT_QUOTES | ENT_HTML5, 'UTF-8');
    $set = function (string $pattern, string $replacement) use (&$html) {
        $html = preg_replace($pattern, $replacement, $html, 1);
    };
    if (!empty($meta['title'])) {
        $t = $e($meta['title']);
        $set('~<title>[^<]*</title>~', '<title>' . $t . '</title>');
        $set('~(<meta property="og:title" content=")[^"]*(">)~', '${1}' . $t . '${2}');
        $set('~(<meta name="twitter:title" content=")[^"]*(">)~', '${1}' . $t . '${2}');
    }
    if (!empty($meta['description'])) {
        $d = $e($meta['description']);
        $set('~(<meta name="description" content=")[^"]*(">)~', '${1}' . $d . '${2}');
        $set('~(<meta property="og:description" content=")[^"]*(">)~', '${1}' . $d . '${2}');
        $set('~(<meta name="twitter:description" content=")[^"]*(">)~', '${1}' . $d . '${2}');
    }
    if (!empty($meta['url'])) {
        $u = $e($meta['url']);
        $set('~(<link rel="canonical" href=")[^"]*(">)~', '${1}' . $u . '${2}');
        $set('~(<meta property="og:url" content=")[^"]*(">)~', '${1}' . $u . '${2}');
    }
    if (!empty($meta['image'])) {
        $i = $e($meta['image']);
        $set('~(<meta property="og:image" content=")[^"]*(">)~', '${1}' . $i . '${2}');
        $set('~(<meta name="twitter:image" content=")[^"]*(">)~', '${1}' . $i . '${2}');
    }
    if (!empty($meta['noindex'])) {
        $set('~<meta name="theme-color"~', '<meta name="robots" content="noindex">' . "\n  " . '<meta name="theme-color"');
    }
    return $html;
}

// What the catalogue's reply says: the resources, an empty list for an ID it does
// not have (it answers 400 "Illegal ids"), or null when it could not be asked.
function product_page_lookup(int $status, $reply): ?array
{
    if (!is_array($reply)) return null;
    if ($status >= 200 && $status < 300) return $reply;
    $error = (string)($reply['error']['message'] ?? '');
    return $status === 400 && stripos($error, 'Illegal ids') !== false ? ['resources' => []] : null;
}
