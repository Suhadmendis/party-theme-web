const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const read = (f) => fs.readFileSync(path.join(__dirname, '..', '..', f), 'utf8');

test('shop has one search box and hides empty categories', () => {
  assert.doesNotMatch(read('shop.html'), /action="shop\.html"/);
  assert.match(read('shop.html'), /v-for="name in visibleFolders"/);
});

test('missing price and missing product are explained', () => {
  assert.match(read('product.html'), /Price on request/);
  assert.match(read('_js/pages/product.js'), /shop\.html\?missing=1/);
  assert.match(read('_js/pages/script.js'), /missing'\) === '1'/);
});

test('home page does not offer a quotation request to visitors', () => {
  assert.doesNotMatch(read('index.html'), /quotation request/);
});

test('the wave above the teal stripe has the same colour as the stripe', () => {
  const css = read('_css/stripe-information.css');
  const colour = css.match(/background-color: #([0-9A-Fa-f]{6})/)[1];
  assert.ok(css.includes("fill='%23" + colour + "'"));
});
