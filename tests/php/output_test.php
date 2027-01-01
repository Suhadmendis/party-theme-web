<?php
// PHP 8.5 reports curl_close() as deprecated and prints the warning ahead of the
// JSON reply, which breaks the catalogue. It has had no effect since PHP 8.0.
test('server code does not call curl_close', function () {
    $root = dirname(__DIR__, 2) . '/server';
    foreach (array_merge(glob("$root/*.php"), glob("$root/*/*.php")) as $file) {
        assert_same(0, preg_match('/\bcurl_close\s*\(/', file_get_contents($file)), basename($file));
    }
});
