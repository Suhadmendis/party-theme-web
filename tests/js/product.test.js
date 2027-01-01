const test = require('node:test');
const assert = require('node:assert');
const { loadScripts } = require('./load');

const s = loadScripts(['_js/pages/product.js']);
const product = { asset_id: 'abc123', categoryName: 'Balloon Arches', data: { name: 'Pink Arch' } };

test('Book Now message names the product, date and page', () => {
  const msg = s.bookingMessage(product, '2027-02-14');
  assert.match(msg, /Pink Arch/);
  assert.match(msg, /2027-02-14/);
  assert.match(msg, /product\.html\?asset_id=abc123/);
});

test('Book Now link is fully encoded', () => {
  const url = s.bookingUrl(product, '');
  assert.ok(url.startsWith('https://wa.me/'));
  assert.ok(!/\s/.test(url), 'no raw spaces');
  assert.match(decodeURIComponent(url.split('text=')[1]), /Pink Arch/);
});

test('related products are unique and leave out the current one', () => {
  const list = [{ asset_id: 'a' }, { asset_id: 'abc123' }, { asset_id: 'a' }, { asset_id: 'b' }];
  assert.strictEqual(JSON.stringify(s.pickRelated(list, 'abc123', 10).map((p) => p.asset_id)), '["a","b"]');
});

test('share link is the product page, not the image', () => {
  assert.strictEqual(s.productPageUrl('abc123'), 'https://partytheme.lk/product.html?asset_id=abc123');
});
