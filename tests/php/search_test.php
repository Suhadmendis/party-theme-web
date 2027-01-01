<?php
require_once __DIR__ . '/../../server/lib/cloudinary.php';

test('plural search words also match the singular', function () {
    assert_same('backdrop', singular_words('backdrops'));
    assert_same('cake stand', singular_words('cakes stands'));
    assert_same('glass', singular_words('glass'));
    assert_same('as', singular_words('as'));
});
