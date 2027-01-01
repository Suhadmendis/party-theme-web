// Loads a browser script into a sandbox with simple stand-ins for the
// browser, so its functions can be tested with Node's built-in test runner:
//   node --test tests/js/
const fs = require('fs');
const path = require('path');
const vm = require('vm');

function loadScripts(files, globals) {
  const store = {};
  const sandbox = Object.assign({
    console: { log() {}, warn() {}, error() {} },
    setTimeout, clearTimeout, URLSearchParams, AbortController, Promise,
    localStorage: {
      getItem: (k) => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: (k) => { delete store[k]; },
    },
    window: { location: { href: '', search: '', pathname: '/' } },
    document: { getElementById: () => null, querySelectorAll: () => [], querySelector: () => null },
    STATIC_FOLDERS: [], STATIC_PRODUCTS: [],
  }, globals || {});
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  for (const f of files) {
    const code = fs.readFileSync(path.join(__dirname, '..', '..', f), 'utf8');
    vm.runInContext(code, sandbox, { filename: f });
  }
  // Reads a top-level const/let (these are not properties of the sandbox).
  sandbox.__get = (name) => vm.runInContext(name, sandbox);
  return sandbox;
}

// Compares values made inside the sandbox with plain values.
function same(actual, expected) {
  return JSON.stringify(actual) === JSON.stringify(expected);
}

module.exports = { loadScripts, same };
