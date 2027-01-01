const test = require('node:test');
const assert = require('node:assert');
const { loadScripts, same } = require('./load');

function withFetch(handler) {
  return loadScripts(['_js/integrations/api.js'], { fetch: handler });
}

function reply(status, body) {
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    json: () => (body === undefined ? Promise.reject(new Error('not json')) : Promise.resolve(body)),
  });
}

test('a network error does not log the seller out', async () => {
  const s = withFetch(() => Promise.reject(new Error('offline')));
  s.setStoredSession({ token: 'a'.repeat(64), user: { name: 'Sam' } });
  const session = await s.getSellerSession();
  assert.ok(session, 'session kept');
  assert.ok(s.getStoredSession(), 'still stored');
});

test('a server error does not log the seller out', async () => {
  const s = withFetch(() => reply(500, { error: 'boom' }));
  s.setStoredSession({ token: 'a'.repeat(64), user: { name: 'Sam' } });
  assert.ok(await s.getSellerSession());
  assert.ok(s.getStoredSession());
});

test('a 401 logs the seller out', async () => {
  const s = withFetch(() => reply(401, { error: 'Unauthorized' }));
  s.setStoredSession({ token: 'a'.repeat(64), user: { name: 'Sam' } });
  assert.strictEqual(await s.getSellerSession(), null);
  assert.strictEqual(s.getStoredSession(), null);
});

test('failed logout still clears this device and reports it', async () => {
  const s = withFetch(() => Promise.reject(new Error('offline')));
  s.setStoredSession({ token: 'a'.repeat(64), user: { name: 'Sam' } });
  const ended = await s.signOutSeller();
  assert.strictEqual(ended, false);
  assert.strictEqual(s.getStoredSession(), null);
});

test('a reply that is not JSON is treated as a failure', async () => {
  const s = withFetch(() => reply(200, undefined));
  await assert.rejects(() => s.apiRequest('/company.php'));
  const company = await s.fetchCompanyInfo();
  assert.strictEqual(company.company_name, 'Chasing Dreams Events', 'fallback used');
});

test('company fallback has no street address or phone from another country', () => {
  const s = withFetch(() => reply(200, {}));
  assert.strictEqual(s.__get('COMPANY_FALLBACK').address_line1, null);
  assert.strictEqual(s.__get('COMPANY_FALLBACK').phone, null);
});
