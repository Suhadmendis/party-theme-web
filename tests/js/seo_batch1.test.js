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
