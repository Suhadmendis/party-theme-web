const test = require('node:test');
const assert = require('node:assert');
const { loadScripts, same } = require('./load');

test('login redirect only allows pages of this site', () => {
  const s = loadScripts(['_js/pages/seller-login.js']);
  assert.strictEqual(s.safeRedirectTarget('quotation.html'), 'quotation.html');
  assert.strictEqual(s.safeRedirectTarget('quotation.html?id=5#top'), 'quotation.html?id=5#top');
  assert.strictEqual(s.safeRedirectTarget('javascript:alert(1)'), 'index.html');
  assert.strictEqual(s.safeRedirectTarget('https://evil.example'), 'index.html');
  assert.strictEqual(s.safeRedirectTarget('//evil.example'), 'index.html');
  assert.strictEqual(s.safeRedirectTarget('/\\evil.example'), 'index.html');
  assert.strictEqual(s.safeRedirectTarget(null), 'index.html');
});

test('login page shows the real reason for inactive or locked accounts', () => {
  const src = require('fs').readFileSync(require('path').join(__dirname, '../../_js/pages/seller-login.js'), 'utf8');
  assert.match(src, /e\.status === 403/);
  assert.match(src, /e\.status === 429/);
});
