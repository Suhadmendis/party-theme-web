const test = require('node:test');
const assert = require('node:assert');
const { loadScripts, same } = require('./load');

function withAxios(handler, extra) {
  return loadScripts(['_js/integrations/cloudinary.js'], Object.assign({ axios: { get: handler } }, extra || {}));
}

test('image addresses get resize and format options', () => {
  const s = withAxios(() => {});
  assert.strictEqual(
    s.cloudinaryImageUrl('https://res.cloudinary.com/x/image/upload/v1/a.jpg', 600),
    'https://res.cloudinary.com/x/image/upload/f_auto,q_auto,c_limit,w_600/v1/a.jpg'
  );
  assert.strictEqual(s.cloudinaryImageUrl('', 600), '');
});

test('an unknown product returns null, not another product', async () => {
  const s = withAxios(() => Promise.resolve({ data: { resources: [] } }),
    { STATIC_PRODUCTS: [{ asset_id: 'other', name: 'Other' }] });
  assert.strictEqual(await s.fetchProductById('missing'), null);
});

test('a failed search throws instead of offering sample products', async () => {
  const s = withAxios(() => Promise.reject(new Error('down')),
    { STATIC_PRODUCTS: [{ asset_id: 'demo', name: 'Demo', asset_folder: 'A', description: '' }] });
  await assert.rejects(() => s.searchProducts('demo'));
});

test('brand files are left out of search results and folder lists', async () => {
  const s = withAxios((url) => {
    if (url.indexOf('action=folders') !== -1) return Promise.resolve({ data: { folders: [{ name: 'Arches' }, { name: 'My Brand' }] } });
    return Promise.resolve({ data: { resources: [
      { asset_id: '1', asset_folder: 'Arches', metadata: { name: 'Arch' } },
      { asset_id: '2', asset_folder: 'My Brand', metadata: { name: 'Logo' } },
    ] } });
  });
  const results = await s.searchProducts('a');
  assert.ok(same(results.map((p) => p.asset_id), ['1']), JSON.stringify(results.map((p) => p.asset_id)));
  const folders = await s.fetchFolders();
  assert.ok(same(folders.map((f) => f.name), ['Arches']), JSON.stringify(folders.map((f) => f.name)));
  const all = await s.fetchFolders({ includeHidden: true });
  assert.strictEqual(all.length, 2);
});

test('home page stops loading folders once it has enough products', async () => {
  let calls = 0;
  const s = withAxios(() => {
    calls++;
    return Promise.resolve({ data: { resources: Array.from({ length: 8 }, (_, i) => ({ asset_id: 'p' + i, asset_folder: 'A' })) } });
  });
  const products = await s.fetchFirstProducts([{ name: 'A' }, { name: 'B' }, { name: 'C' }], 6);
  assert.strictEqual(products.length, 6);
  assert.strictEqual(calls, 1);
});

test('one failing folder does not replace everything with sample data', async () => {
  let n = 0;
  const s = withAxios(() => {
    n++;
    if (n === 1) return Promise.reject(new Error('down'));
    return Promise.resolve({ data: { resources: [{ asset_id: 'real', asset_folder: 'B' }] } });
  }, { STATIC_PRODUCTS: [{ asset_id: 'demo', asset_folder: 'A' }] });
  const products = await s.fetchFirstProducts([{ name: 'A' }, { name: 'B' }], 6);
  assert.ok(same(products.map((p) => p.asset_id), ['real']), JSON.stringify(products.map((p) => p.asset_id)));
});

test('a non-JSON reply falls back to sample folders', async () => {
  const s = withAxios(() => Promise.resolve({ data: '<html>' }), { STATIC_FOLDERS: [{ name: 'Sample' }] });
  const folders = await s.fetchFolders();
  assert.ok(same(folders.map((f) => f.name), ['Sample']), JSON.stringify(folders.map((f) => f.name)));
});
