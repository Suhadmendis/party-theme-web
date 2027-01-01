# Performance and Code Quality Bugs
Created: 2026-12-31
Last updated: 2026-12-31
**Active bugs: 13**

---

## 1. Home page loads every folder to show six products
**Found:** 2026-12-31
**Where:** `_js/pages/index.js`
**What:** About 8 API calls; one failure replaces all with sample data.
**Effect:** Slow offers and heavy API use.
**Status:** Open

## 2. No caching of catalogue or company data
**Found:** 2026-12-31
**Where:** `server/cloudinary_proxy.php`, `_js/integrations/`
**What:** Every view repeats the calls.
**Effect:** Slow pages, rate limit risk.
**Status:** Open

## 3. Black loading screen can hang
**Found:** 2026-12-31
**Where:** `shop.html`, `product.html`, proxy
**What:** No request timeout.
**Effect:** Site stuck behind the overlay.
**Status:** Open

## 4. Product page waits one second before loading
**Found:** 2026-12-31
**Where:** `_js/pages/product.js`
**What:** Fixed `setTimeout`.
**Effect:** Every product view is delayed.
**Status:** Open

## 5. Vue development build shipped
**Found:** 2026-12-31
**Where:** `_js/vendor/vue.js`
**What:** 366 KB unminified, with console warning.
**Effect:** Slower pages.
**Status:** Open

## 6. Render-blocking scripts and duplicate jQuery
**Found:** 2026-12-31
**Where:** all pages
**What:** About 568 KB of scripts in head; jQuery loads twice.
**Effect:** Slower first paint.
**Status:** Open

## 7. Full-size product images
**Found:** 2026-12-31
**Where:** `_js/integrations/cloudinary.js`
**What:** No resize or format transforms (sizes not measured).
**Effect:** Heavy mobile downloads.
**Status:** Open

## 8. Unused scripts loaded
**Found:** 2026-12-31
**Where:** `product.html`, `packages.html`, `seller-login.html`
**What:** Facebook SDK, Maps, sample data and axios where not needed.
**Effect:** Wasted downloads.
**Status:** Open

## 9. Heavy and unused images
**Found:** 2026-12-31
**Where:** `_css/hero.css`, `images/`
**What:** 174 KB JPG used while 44 KB WebP is unused; unused files remain.
**Effect:** Slower hero and dead weight.
**Status:** Open

## 10. Duplicate folder requests
**Found:** 2026-12-31
**Where:** `_js/pages/script.js`
**What:** Cache fills only after the reply; failures cache sample data.
**Effect:** Extra calls and stale data.
**Status:** Open

## 11. No 404 page or favicon.ico
**Found:** 2026-12-31
**Where:** project root
**What:** Icon is a WebP labelled PNG.
**Effect:** Default error page; failed icon requests.
**Status:** Open

## 12. Debug output and dead code
**Found:** 2026-12-31
**Where:** `_js/pages/product.js`, `_js/integrations/`
**What:** `console.log` calls and unused functions.
**Effect:** Noise and harder upkeep.
**Status:** Open

## 13. Popper version does not match Bootstrap
**Found:** 2026-12-31
**Where:** all pages
**What:** Popper 2 with Bootstrap 4.
**Effect:** Dropdowns or tooltips would fail if added.
**Status:** Open
