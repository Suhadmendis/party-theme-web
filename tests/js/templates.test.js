// Compiles every page's Vue templates, so a typo in the markup fails a test
// instead of breaking the page.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..', '..');
// Vue's template compiler decodes text through a DOM element; a tiny stand-in is enough.
global.document = global.document || {
  createElement: () => {
    let html = '';
    return {
      set innerHTML(v) { html = v; },
      get innerHTML() { return html; },
      get textContent() { return html.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&'); },
    };
  },
};
const Vue = require(path.join(root, 'tests/vendor/vue.js'));
Vue.config.productionTip = false;
Vue.config.devtools = false;

for (const page of fs.readdirSync(root).filter((f) => f.endsWith('.html'))) {
  test('Vue markup compiles: ' + page, () => {
    const html = fs.readFileSync(path.join(root, page), 'utf8');
    let body = html.slice(html.indexOf('<body'), html.lastIndexOf('</body>'));
    body = body.replace(/<body[^>]*>/, '')
      .replace(/<script[\s\S]*?<\/script>/g, '')
      .replace(/<style[\s\S]*?<\/style>/g, '')
      .replace(/<!--[\s\S]*?-->/g, '');
    const problems = [];
    const origError = console.error;
    console.error = (msg) => problems.push(String(msg));
    try {
      const out = Vue.compile('<div>' + body + '</div>');
      (out.errors || []).forEach((e) => problems.push(String(e)));
    } finally {
      console.error = origError;
    }
    const real = problems.filter((p) => /Error compiling template|invalid expression|Raw expression/i.test(p));
    assert.deepStrictEqual(real, []);
  });
}
