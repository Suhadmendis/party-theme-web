// Business details decided by the owner on 2027-01-01.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..', '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const pages = fs.readdirSync(root).filter((f) => f.endsWith('.html'));
const scripts = ['_js/integrations/api.js', '_js/pages/index.js', '_js/pages/product.js', '_js/pages/package.js'];

test('no old brand, location, number or eco claim is left', () => {
  const old = /Chasing ?Dreams|Westchester|Ardsley|94778182596|biodegradable|image-decor/i;
  for (const f of pages.concat(scripts, ['server/lib/quotation.php'])) {
    assert.doesNotMatch(read(f), old, f);
  }
});

test('currency defaults to LKR', () => {
  assert.match(read('_js/pages/quotation.js'), /QT_DEFAULT_CURRENCY = 'LKR'/);
  assert.match(read('server/config.php'), /'CURRENCY_CODE', 'LKR'/);
});

test('seller pages do not load analytics', () => {
  for (const f of ['quotation.html', 'seller-login.html', 'cloudinary-structure.html']) {
    assert.doesNotMatch(read(f), /googletagmanager|gtag\(/, f);
  }
});

test('home page structured data is valid JSON', () => {
  const blocks = [...read('index.html').matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  assert.strictEqual(blocks.length, 3);
  blocks.forEach((b) => JSON.parse(b[1]));
});

test('the home page shows no placeholder reviews', () => {
  for (const f of ['index.html', '_js/pages/index.js']) assert.doesNotMatch(read(f), /testimonial|Client One/i, f);
});
