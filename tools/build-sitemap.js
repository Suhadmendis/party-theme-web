// Run after adding, removing or changing a public page: rewrites sitemap.xml.
// Lists every page without a noindex tag (the 404 page and product.html are
// left out: product pages are in server/sitemap_products.php). lastmod is the
// date of the page's last git commit, or today if it has unsaved changes.
// Plain Node, not a build step: the site works without it.
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const ORIGIN = 'https://partytheme.lk';
const SKIP = ['404.html', 'product.html'];
const FIRST = ['index.html', 'shop.html', 'packages.html'];
const SETTINGS = {
  'index.html': ['weekly', '1.0'],
  'shop.html': ['weekly', '0.9'],
  'packages.html': ['monthly', '0.8'],
};

function publicPages() {
  const pages = fs.readdirSync(root).filter((f) => f.endsWith('.html') && !SKIP.includes(f))
    .filter((f) => !/<meta name="robots" content="noindex/.test(fs.readFileSync(path.join(root, f), 'utf8')));
  const rest = pages.filter((f) => !FIRST.includes(f)).sort();
  return FIRST.filter((f) => pages.includes(f)).concat(rest);
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

function lastChanged(file) {
  try {
    const dirty = execFileSync('git', ['status', '--porcelain', '--', file], { cwd: root, encoding: 'utf8' }).trim();
    if (dirty) return today();
    const date = execFileSync('git', ['log', '-1', '--format=%cs', '--', file], { cwd: root, encoding: 'utf8' }).trim();
    return date || today();
  } catch (e) {
    return today();
  }
}

function sitemapXml(entries) {
  const urls = entries.map(({ page, lastmod }) => {
    const [freq, priority] = SETTINGS[page] || ['monthly', '0.7'];
    const loc = page === 'index.html' ? ORIGIN + '/' : ORIGIN + '/' + page;
    return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${freq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
  });
  return '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<!-- Main pages, written by tools/build-sitemap.js. Product pages are listed in /server/sitemap_products.php. -->\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls.join('\n') + '\n</urlset>\n';
}

if (require.main === module) {
  const entries = publicPages().map((page) => ({ page, lastmod: lastChanged(page) }));
  fs.writeFileSync(path.join(root, 'sitemap.xml'), sitemapXml(entries));
  console.log('sitemap.xml: ' + entries.length + ' pages');
}

module.exports = { publicPages, sitemapXml };
