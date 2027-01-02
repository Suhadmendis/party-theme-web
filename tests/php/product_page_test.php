<?php
// Product pages carry their own title, description and canonical before scripts run.
require_once dirname(__DIR__, 2) . '/server/lib/product_page.php';

$__page = fn() => file_get_contents(dirname(__DIR__, 2) . '/product.html');

test('product meta matches the browser version', function () {
    $m = product_page_meta(['asset_id' => 'abc123', 'metadata' => ['name' => 'Gold Balloon Arch', 'description' => 'Six metre arch']]);
    assert_same('Gold Balloon Arch for Rent in Colombo | Party Theme', $m['title']);
    assert_same('Rent Gold Balloon Arch in Colombo from Party Theme. Six metre arch. Check your date on WhatsApp.', $m['description']);
    assert_same('https://partytheme.lk/product.html?asset_id=abc123', $m['url']);
});

test('long product descriptions are cut to 155 characters', function () {
    $m = product_page_meta(['asset_id' => 'a1', 'metadata' => ['name' => 'Arch', 'description' => str_repeat('lovely words ', 30)]]);
    assert_true(mb_strlen($m['description']) <= 155, 'too long');
    assert_true(str_ends_with($m['description'], '…'), 'no ellipsis');
});

test('product page head gets the product values, escaped', function () use ($__page) {
    $out = product_page_html($__page(), [
        'title' => 'Pink & White Arch for Rent in Colombo | Party Theme',
        'description' => 'Rent "pink" arch.',
        'url' => 'https://partytheme.lk/product.html?asset_id=x9',
        'image' => 'https://res.cloudinary.com/demo/image/upload/a.jpg',
    ]);
    assert_true(str_contains($out, '<title>Pink &amp; White Arch for Rent in Colombo | Party Theme</title>'), 'title');
    assert_true(str_contains($out, '<link rel="canonical" href="https://partytheme.lk/product.html?asset_id=x9">'), 'canonical');
    assert_true(str_contains($out, '<meta property="og:url" content="https://partytheme.lk/product.html?asset_id=x9">'), 'og:url');
    assert_true(str_contains($out, '<meta name="description" content="Rent &quot;pink&quot; arch.">'), 'description');
    assert_true(str_contains($out, '<meta name="twitter:image" content="https://res.cloudinary.com/demo/image/upload/a.jpg">'), 'image');
    assert_same(0, substr_count($out, 'href="https://partytheme.lk/product.html">'), 'old canonical left');
});

test('a missing product page is marked noindex', function () use ($__page) {
    $out = product_page_html($__page(), ['noindex' => true]);
    assert_same(1, substr_count($out, '<meta name="robots" content="noindex">'));
});

test('htaccess sends product pages through the server', function () {
    $ht = file_get_contents(dirname(__DIR__, 2) . '/.htaccess');
    assert_true(str_contains($ht, 'RewriteRule ^product\.html$ server/product_page.php [L]'), 'rule missing');
});

test('an ID the catalogue does not have counts as missing, other failures do not', function () {
    assert_same(['resources' => []], product_page_lookup(400, ['error' => ['message' => 'Illegal ids given']]));
    assert_same(['resources' => []], product_page_lookup(200, ['resources' => []]));
    assert_same(null, product_page_lookup(400, ['error' => ['message' => 'Something else']]));
    assert_same(null, product_page_lookup(401, ['error' => ['message' => 'Invalid credentials']]));
    assert_same(null, product_page_lookup(0, null));
});
