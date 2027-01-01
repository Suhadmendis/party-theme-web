<?php
require_once __DIR__ . '/../../server/lib/cloudinary.php';
require_once __DIR__ . '/../../server/lib/rate_limit.php';
require_once __DIR__ . '/../../server/lib/quotation.php';

test('search text cannot change the Cloudinary filter', function () {
    $expr = cloudinary_search_expression('x* OR resource_type:video');
    assert_same(
        'resource_type:image AND (metadata.name:x\*\ OR\ resource_type\:video* OR metadata.description:x\*\ OR\ resource_type\:video*)',
        $expr
    );
});

test('two-word search is escaped, not split', function () {
    assert_same('red\ balloon', cloudinary_escape_term("  red   balloon "));
});

test('quotes and brackets are escaped in search', function () {
    assert_same('a\(b\)\"c\"', cloudinary_escape_term('a(b)"c"'));
});

test('login is locked after 5 failures and unlocks after 15 minutes', function () {
    $key = 'test|' . bin2hex(random_bytes(6));
    $now = 1000000;
    for ($i = 0; $i < 4; $i++) login_record_failure($key, $now);
    assert_same(false, login_is_locked($key, $now), 'four failures');
    login_record_failure($key, $now);
    assert_same(true, login_is_locked($key, $now), 'five failures');
    assert_same(false, login_is_locked($key, $now + LOGIN_WINDOW_SECONDS + 1), 'after window');
    login_clear($key);
    assert_same(false, login_is_locked($key, $now), 'after clear');
});

test('customer name and items are escaped in the quotation email', function () {
    $html = build_quotation_email_html(
        ['reference' => 'QT-00000001', 'customer_name' => '<a href="http://x">Win</a>', 'customer_email' => 'a@b.co',
         'created_at' => '2026-12-31 10:00:00', 'subtotal' => 10, 'grand_total' => 10],
        [['item_name' => '<script>x</script>', 'quantity' => '2.00', 'unit_price' => '5', 'subtotal' => '10', 'sort_order' => 0]],
        'USD', 'hello@example.com'
    );
    assert_true(strpos($html, '<a href="http://x">') === false, 'customer link must be escaped');
    assert_true(strpos($html, '&lt;a href=&quot;http://x&quot;&gt;Win&lt;/a&gt;') !== false, 'escaped name shown');
    assert_true(strpos($html, '<script>') === false, 'item script must be escaped');
});

test('product sitemap lists product pages and skips brand files and bad ids', function () {
    $urls = sitemap_product_urls('https://partytheme.lk/', [
        ['asset_id' => 'abc123', 'asset_folder' => 'Arches'],
        ['asset_id' => 'abc123', 'asset_folder' => 'Arches'],
        ['asset_id' => 'logo1', 'asset_folder' => 'My Brand'],
        ['asset_id' => '<x>', 'asset_folder' => 'Arches'],
    ]);
    assert_same(['https://partytheme.lk/product.html?asset_id=abc123'], $urls);
    assert_true(strpos(sitemap_xml($urls), '<loc>https://partytheme.lk/product.html?asset_id=abc123</loc>') !== false);
});
