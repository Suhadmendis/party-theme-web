// The booking calendar must fit phone widths (320px and up): its day grid and
// day cells are limited to the calendar's own width, not flatpickr's fixed sizes.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const css = fs.readFileSync(path.join(__dirname, '../../_css/product.css'), 'utf8');

function rule(selectorPart) {
  const re = new RegExp('([^{}]*' + selectorPart.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[^{}]*)\\{([^}]*)\\}', 'g');
  const out = [];
  let m;
  while ((m = re.exec(css))) out.push(m[2]);
  return out.join('\n');
}

test('calendar box takes the available width', () => {
  assert.match(rule('.calendar-wrap .flatpickr-calendar.inline'), /width:\s*100%\s*!important/);
});

test('day grid cannot be wider than the calendar', () => {
  const body = rule('.calendar-wrap .dayContainer');
  assert.match(body, /width:\s*100%\s*!important/);
  assert.match(body, /min-width:\s*0\s*!important/);
  assert.match(body, /max-width:\s*100%\s*!important/);
});

test('each day is one seventh of the row, so Saturday always shows', () => {
  const body = rule('.calendar-wrap .flatpickr-day');
  assert.match(body, /max-width:\s*14\.2857%/);
  assert.match(body, /flex-basis:\s*14\.2857%/);
});

test('calendar is not shrunk with a transform or made to scroll sideways', () => {
  assert.doesNotMatch(rule('.calendar-wrap'), /transform:\s*scale|overflow-x:\s*auto/);
});
