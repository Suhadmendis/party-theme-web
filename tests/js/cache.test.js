// Browsers keep scripts and styles for a day. Each address carries the file's
// fingerprint, so a changed file is fetched at once and always matches its page.
const test = require('node:test');
const assert = require('node:assert');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..', '..');

test('local scripts and styles are addressed with their current fingerprint', () => {
  for (const page of fs.readdirSync(root).filter((f) => f.endsWith('.html'))) {
    const html = fs.readFileSync(path.join(root, page), 'utf8');
    for (const [, file, version] of html.matchAll(/(?:src|href)="\/?(_(?:js|css)\/[^"?]+)(?:\?v=([0-9a-f]+))?"/g)) {
      const hash = crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex').slice(0, 8);
      assert.strictEqual(version, hash, page + ': ' + file + ' (run: node tools/version-assets.js)');
    }
  }
});
