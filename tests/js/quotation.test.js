const test = require('node:test');
const assert = require('node:assert');
const { loadScripts } = require('./load');

const s = loadScripts(['_js/pages/quotation.js']);

test('catalogue price is read from the product metadata', () => {
  assert.strictEqual(s.qtPriceOf({ metadata: { amount: '15000' } }), 15000);
  assert.strictEqual(s.qtPriceOf({ metadata: { amount: '1,250.50' } }), 1250.5);
  assert.strictEqual(s.qtPriceOf({ metadata: { amount: '' } }), 0);
});

test('amounts are rounded to cents', () => {
  assert.strictEqual(s.qtRoundMoney(0.1 + 0.2), 0.3);
  assert.strictEqual(s.qtRoundMoney(10.005), 10.01);
  assert.strictEqual(s.qtRoundMoney('abc'), 0);
});

test('quantity 0, blank names and negative prices are caught before saving', () => {
  const problems = s.qtValidateItems([
    { item_name: 'Arch', quantity: 0, unit_price: 5 },
    { item_name: '  ', quantity: 1, unit_price: 5 },
    { item_name: 'Garland', quantity: 2, unit_price: -1 },
    { item_name: 'Ok', quantity: 1, unit_price: 0 },
  ]);
  assert.strictEqual(problems.length, 3);
  assert.match(problems[0], /Item 1 needs a quantity/);
  assert.match(problems[1], /Item 2 needs a name/);
  assert.match(problems[2], /Item 3 needs a price/);
});
