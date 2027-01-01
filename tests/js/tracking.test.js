const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { linkEvent } = require('../../_js/integrations/tracking.js');

const read = (f) => fs.readFileSync(path.join(__dirname, '..', '..', f), 'utf8');

test('WhatsApp, phone and share links become events', () => {
  const wa = linkEvent('https://wa.me/94763755585?text=hi', { track: 'book_now', trackItem: 'Pink Arch' });
  assert.deepStrictEqual(wa, { name: 'whatsapp_click', params: { button: 'book_now', item_name: 'Pink Arch' } });
  assert.strictEqual(linkEvent('tel:076 3755 585').name, 'phone_click');
  assert.strictEqual(linkEvent('https://www.facebook.com/sharer/sharer.php?u=x').name, 'share');
  assert.strictEqual(linkEvent('shop.html'), null);
});

test('public pages load tracking and skip local visits; seller pages do not track', () => {
  for (const f of ['index.html', 'shop.html', 'product.html', 'packages.html', 'balloon-arches.html', 'backdrops.html', 'light-up-numbers.html', 'birthday-decorations.html', 'baby-shower-decorations.html', 'gender-reveal-decorations.html', 'bride-to-be-decorations.html']) {
    assert.match(read(f), /_js\/integrations\/tracking\.js/, f);
    assert.match(read(f), /ga-disable-G-9GWWDEJLHQ/, f);
  }
  for (const f of ['quotation.html', 'seller-login.html', 'cloudinary-structure.html']) {
    assert.doesNotMatch(read(f), /tracking\.js/, f);
  }
});
