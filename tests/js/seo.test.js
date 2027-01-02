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

const services = ['balloon-arches.html', 'backdrops.html', 'light-up-numbers.html',
    'birthday-decorations.html', 'baby-shower-decorations.html', 'gender-reveal-decorations.html', 'bride-to-be-decorations.html',
    'engagement-decorations.html', 'wedding-decorations.html', 'kids-party-themes.html'];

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

test('public pages are marked as Sri Lankan English and titles match local searches', () => {
    for (const page of ['index.html', 'shop.html', 'packages.html', 'product.html', ...services]) {
        assert.ok(read(page).includes('<html lang="en-LK">'), page);
        assert.ok(read(page).includes('<meta property="og:locale" content="en_LK">'), page);
    }
    assert.match(read('shop.html'), /<title>Party Items for Rent in Colombo/);
    assert.match(read('birthday-decorations.html'), /<title>Birthday Decorations in Colombo/);
});

const { loadScripts } = require('./load');

test('Product data is only given for a product with a price (Search Console needs offers)', () => {
    const s = loadScripts(['_js/pages/product.js']);
    const base = { asset_id: 'a1', asset_folder: 'Animals', secure_url: 'https://x/t.jpg', metadata: { name: 'Tiger' } };
    for (const meta of [{ name: 'Tiger' }, { name: 'Tiger', amount: '' }, { name: 'Tiger', amount: 'on request' }, { name: 'Tiger', amount: 0 }]) {
        const plain = s.productStructuredData({ ...base, metadata: meta })['@graph'];
        assert.strictEqual(plain.map((n) => n['@type']).join(), 'BreadcrumbList', JSON.stringify(meta));
        assert.strictEqual(plain[0].itemListElement.length, 3);
    }
    const priced = s.productStructuredData({ ...base, metadata: { name: 'Tiger', amount: 1500 } })['@graph'];
    assert.strictEqual(priced.map((n) => n['@type']).join(), 'Product,BreadcrumbList');
    assert.strictEqual(priced[0].name, 'Tiger');
    assert.strictEqual(priced[0].offers.price, 1500);
    assert.strictEqual(priced[0].offers.priceCurrency, 'LKR');
});

test('every structured data block on public pages is valid JSON and share images exist', () => {
    for (const page of ['index.html', 'shop.html', 'product.html', 'packages.html', ...services]) {
        const html = read(page);
        for (const [, block] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(block);
        assert.ok(html.includes('content="https://partytheme.lk/images/share.jpg"'), page);
        assert.ok(html.includes('summary_large_image'), page);
    }
    assert.ok(fs.existsSync(path.join(root, 'images/share.jpg')));
});

test('a long product description is cut between words', () => {
    const s = loadScripts(['_js/pages/product.js']);
    const words = 'lavender '.repeat(40);
    const text = s.productStructuredData({ asset_id: 'a', metadata: { name: 'Prop', description: words, amount: 900 } })['@graph'][0].description;
    assert.ok(text.length <= 155);
    assert.match(text, /lavender…$/);
});

test('occasion pages say the items can be rented', () => {
    for (const page of services.slice(3)) {
        const main = read(page).split('<footer')[0];
        assert.match(main, /<title>[^<]*Rent/, page);
        assert.match(main, /<a href="shop\.html">rental shop<\/a>/, page);
    }
});

test('the home page heading says what is offered and where', () => {
    const html = read('index.html');
    assert.strictEqual(html.match(/<h1[\s>]/g).length, 1);
    assert.match(html, /<h1[^>]*>Party Decorations &amp; Rentals in Colombo<\/h1>/);
});

test('home links use the canonical address', () => {
    for (const page of fs.readdirSync(root).filter(f => f.endsWith('.html'))) {
        assert.doesNotMatch(read(page), /href="index\.html/, page);
    }
});

test('occasion links are styled cards, each with an icon', () => {
    assert.match(read('_css/test.css'), /\.occasion-grid\s*\{[^}]*display:\s*grid/);
    for (const page of ['index.html', 'shop.html', 'packages.html', 'product.html']) {
        const grid = read(page).match(/<ul class="occasion-grid">[\s\S]*?<\/ul>/)[0];
        const links = grid.match(/<a class="occasion-link" href="[a-z-]+\.html"><i class="fa-solid fa-[a-z-]+" aria-hidden="true"><\/i><span>/g);
        assert.strictEqual(links.length, 10, page);
    }
});
