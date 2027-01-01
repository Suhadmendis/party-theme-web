<?php
require_once __DIR__ . '/../../server/lib/quotation.php';

test('server works out totals from the items, not the browser', function () {
    [$items, $subtotal, $grand] = normalize_quotation_items([
        ['item_name' => 'Arch', 'quantity' => 2, 'unit_price' => 10.005],
        ['item_name' => 'Garland', 'quantity' => '3', 'unit_price' => '0.1', 'subtotal' => 999],
    ]);
    assert_same(20.02, $items[0]['subtotal']);
    assert_same(0.3, $items[1]['subtotal'], 'browser subtotal ignored');
    assert_same(20.32, $subtotal);
    assert_same(20.32, $grand);
});

test('quantity 0 is refused, not saved as 1', function () {
    [$items, $error] = normalize_quotation_items([['item_name' => 'Arch', 'quantity' => 0, 'unit_price' => 5]]);
    assert_same(null, $items);
    assert_same('Item 1 needs a quantity above 0.', $error);
});

test('negative price is refused', function () {
    [$items] = normalize_quotation_items([['item_name' => 'Arch', 'quantity' => 1, 'unit_price' => -5]]);
    assert_same(null, $items);
});

test('blank item name is refused', function () {
    [$items, $error] = normalize_quotation_items([['item_name' => '   ', 'quantity' => 1, 'unit_price' => 5]]);
    assert_same(null, $items);
    assert_same('Item 1 needs a name.', $error);
});

test('wrong value types are refused', function () {
    [$items] = normalize_quotation_items([['item_name' => ['x'], 'quantity' => 1, 'unit_price' => 5]]);
    assert_same(null, $items, 'array name');
    [$items] = normalize_quotation_items([['item_name' => 'x', 'quantity' => 'lots', 'unit_price' => 5]]);
    assert_same(null, $items, 'text quantity');
    [$items] = normalize_quotation_items('not a list');
    assert_same(null, $items, 'items not a list');
});

test('email addresses are checked', function () {
    assert_true(is_valid_email('a@b.co'));
    assert_same(false, is_valid_email('not-an-email'));
    assert_same(false, is_valid_email(''));
});

test('reference from counter', function () {
    assert_same('QT-00000042', quotation_reference('42'));
});

test('date search understands the shown date format', function () {
    assert_same('2026-12-31', search_date('Dec 31, 2026'));
    assert_same('2026-12-31', search_date('2026-12-31'));
    assert_same('2026-12-31', search_date('December 31, 2026'));
    assert_same('2026-12-31', search_date('12/31/2026'));
    assert_same(null, search_date('QT-00000012'));
    assert_same(null, search_date('Jane'));
});

test('email totals are formatted with currency', function () {
    $html = build_quotation_email_html(
        ['reference' => 'QT-1', 'customer_name' => 'Jane', 'customer_email' => '', 'created_at' => '2026-12-31',
         'subtotal' => '1234.5', 'grand_total' => '1234.5'],
        [], 'USD', ''
    );
    assert_true(strpos($html, 'USD 1,234.50') !== false, 'formatted total with currency');
});
