const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '../..');
const pages = fs.readdirSync(root).filter(name => name.endsWith('.html'));
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

// These two hosts send a different file per request or browser, so they cannot be hashed.
const unhashable = /^https:\/\/(www\.googletagmanager\.com|fonts\.googleapis\.com)\//;

test('CDN scripts and styles carry integrity hashes', () => {
    for (const page of pages) {
        for (const [tag] of read(page).matchAll(/<(?:script|link)\b[^>]*>/g)) {
            if (/<link/.test(tag) && !/rel="stylesheet"/.test(tag)) continue;
            const url = (tag.match(/(?:src|href)="(https?:\/\/[^"]+)"/) || [])[1];
            if (!url || unhashable.test(url)) continue;
            assert.match(tag, /integrity="sha384-[A-Za-z0-9+/]{64}"/, `${page}: ${url}`);
            assert.match(tag, /crossorigin="anonymous"/, `${page}: ${url}`);
        }
    }
});

test('pages load the production Vue build, same version as the one used by the tests', () => {
    for (const page of pages) {
        assert.doesNotMatch(read(page), /_js\/vendor\/vue\.js/, page);
    }
    const version = file => read(file).match(/Vue\.js v([\d.]+)/)[1];
    assert.strictEqual(version('_js/vendor/vue.min.js'), version('tests/vendor/vue.js'));
});
