// Run after changing a file in _js/ or _css/: updates the ?v= fingerprint on
// every page. Plain Node, not a build step: pages work without it.
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
for (const page of fs.readdirSync(root).filter((f) => f.endsWith('.html'))) {
  const full = path.join(root, page);
  const html = fs.readFileSync(full, 'utf8');
  const next = html.replace(/((?:src|href)="\/?)(_(?:js|css)\/[^"?]+)(?:\?v=[0-9a-f]+)?"/g, (m, start, file) => {
    const hash = crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex').slice(0, 8);
    return start + file + '?v=' + hash + '"';
  });
  if (next !== html) fs.writeFileSync(full, next);
}
