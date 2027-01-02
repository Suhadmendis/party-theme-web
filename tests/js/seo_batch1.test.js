// SEO batch 1 (2027-01-02): what search engines see before any script runs.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '../..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const pages = fs.readdirSync(root).filter((f) => f.endsWith('.html'));
const isPublic = (html) => !/<meta name="robots" content="noindex/.test(html);
const publicPages = pages.filter((f) => isPublic(read(f)));

test('public pages hold no raw template text', () => {
  assert.ok(publicPages.length >= 11);
  for (const f of publicPages) assert.doesNotMatch(read(f), /\{\{/, f);
});

test('the footer shows real business details in the HTML and is not hidden', () => {
  for (const f of pages.filter((p) => read(p).includes('id="footer-app"'))) {
    const footer = read(f).match(/<footer id="footer-app"[\s\S]*?<\/footer>/)[0];
    assert.doesNotMatch(footer, /v-cloak/, f);
    assert.match(footer, /v-text="company.phone">076 3755 585</, f);
    assert.match(footer, /<span v-text="displayAddress">Havelock Town, Colombo<\/span>/, f);
    assert.match(footer, /<p v-text="company.description">We provide luxury balloon decor/, f);
  }
});

test('footer starts with the same details the HTML shows', () => {
  assert.match(read('_js/pages/footer.js'), /company: Object\.assign\(\{\}, typeof COMPANY_FALLBACK/);
  const fallback = read('_js/integrations/api.js');
  assert.match(fallback, /phone:\s+'076 3755 585'/);
  assert.match(fallback, /city:\s+'Havelock Town, Colombo'/);
});

test('home page questions are in the HTML and match the FAQPage data', () => {
  const html = read('index.html');
  const data = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map((m) => JSON.parse(m[1])).find((d) => d['@type'] === 'FAQPage');
  assert.ok(data);
  const text = (s) => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  const shown = [...html.matchAll(/<button class="faq-question"[\s\S]*?<span>([^<]+)<\/span>[\s\S]*?<div class="faq-answer-inner">([\s\S]*?)<\/div>/g)]
    .map((m) => [m[1].trim(), text(m[2])]);
  assert.deepStrictEqual(shown, data.mainEntity.map((q) => [q.name, q.acceptedAnswer.text]));
});

test('business details in the structured data match on every page and in the footer', () => {
  const nodes = [];
  const walk = (n) => {
    if (Array.isArray(n)) return n.forEach(walk);
    if (n && typeof n === 'object') {
      if (n['@type'] === 'LocalBusiness') nodes.push(n);
      Object.values(n).forEach(walk);
    }
  };
  for (const f of publicPages) {
    for (const m of read(f).matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) walk(JSON.parse(m[1]));
  }
  assert.ok(nodes.length >= 8);
  for (const n of nodes) {
    assert.strictEqual(n['@id'], 'https://partytheme.lk/#business');
    assert.strictEqual(n.name, 'Party Theme');
    assert.strictEqual(n.address.addressLocality, 'Havelock Town, Colombo');
    if (n.telephone) assert.strictEqual(n.telephone, '+94763755585');
  }
});

test('every public page is in sitemap.xml, and no hidden page is', () => {
  const { publicPages: listed } = require('../../tools/build-sitemap.js');
  const sitemap = read('sitemap.xml');
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const expected = listed().map((p) => p === 'index.html' ? 'https://partytheme.lk/' : 'https://partytheme.lk/' + p);
  assert.deepStrictEqual(locs, expected, 'run: node tools/build-sitemap.js');
  for (const f of pages.filter((p) => !isPublic(read(p)))) assert.ok(!sitemap.includes('/' + f), f);
});

test('service pages link to each other, and shop, packages and product link to them', () => {
  const services = ['birthday-decorations.html', 'baby-shower-decorations.html', 'gender-reveal-decorations.html',
    'bride-to-be-decorations.html', 'balloon-arches.html', 'backdrops.html', 'light-up-numbers.html',
    'engagement-decorations.html', 'wedding-decorations.html', 'kids-party-themes.html'];
  for (const f of services.concat(['shop.html', 'packages.html', 'product.html'])) {
    const main = read(f).split('<footer')[0];
    for (const other of services.filter((s) => s !== f)) assert.ok(main.includes(`href="${other}"`), f + ' -> ' + other);
  }
});

test('each service page has a WhatsApp button near the top and at the end', () => {
  for (const f of ['birthday-decorations.html', 'balloon-arches.html', 'backdrops.html', 'light-up-numbers.html',
    'baby-shower-decorations.html', 'gender-reveal-decorations.html', 'bride-to-be-decorations.html',
    'engagement-decorations.html', 'wedding-decorations.html', 'kids-party-themes.html']) {
    assert.strictEqual((read(f).match(/class="package-enquire-btn"[^>]*href="https:\/\/wa\.me\/94763755585/g) || []).length, 2, f);
  }
});
