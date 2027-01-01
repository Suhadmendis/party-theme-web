const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '../..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('http and www are redirected to one https address', () => {
    // Two separate rules: the live LiteSpeed server ignored a combined [OR] rule.
    const rules = read('.htaccess');
    const target = String.raw`\s+RewriteRule \^ https://partytheme\.lk%\{REQUEST_URI\} \[R=301,L\]`;
    assert.match(rules, new RegExp(String.raw`RewriteCond %\{HTTPS\} !on\s+RewriteCond %\{HTTP_HOST\} \^\(www\\\.\)\?partytheme\\\.lk \[NC\]` + target));
    assert.match(rules, new RegExp(String.raw`RewriteCond %\{HTTP_HOST\} \^www\\\.partytheme\\\.lk \[NC\]` + target));
});

test('the home page preloads its hero image, the largest thing on screen', () => {
    const preload = read('index.html').match(/<link rel="preload" as="image"[^>]*>/);
    assert.ok(preload);
    const file = preload[0].match(/href="([^"]+)"/)[1];
    assert.ok(read('_css/hero.css').includes(file));
    assert.match(preload[0], /fetchpriority="high"/);
});

test('fixed images on the home page declare their size', () => {
    const images = [...read('index.html').matchAll(/<img\s(?:[^>]*\s)?src="[^"]+"[^>]*>/g)].map(m => m[0]);
    assert.ok(images.length >= 3);
    for (const img of images) {
        assert.match(img, /\swidth="\d+"/, img);
        assert.match(img, /\sheight="\d+"/, img);
    }
});

const services = ['balloon-arches.html', 'backdrops.html', 'light-up-numbers.html'];

test('each service page is in the sitemap, linked from the home page and self-canonical', () => {
    for (const page of services) {
        const url = 'https://partytheme.lk/' + page;
        const html = read(page);
        assert.ok(read('sitemap.xml').includes(`<loc>${url}</loc>`), page);
        assert.ok(read('index.html').includes(`href="${page}"`), page);
        assert.ok(html.includes(`<link rel="canonical" href="${url}">`), page);
        assert.strictEqual(html.match(/<h1[\s>]/g).length, 1, page);
        JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    }
});
