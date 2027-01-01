# Website Bugs
Created: 2026-12-31
Last updated: 2027-01-02
**Active bugs: 3**

---

## 13. Bootstrap version mismatch
**Found:** 2026-12-31
**Where:** all pages
**What:** Local CSS is 5.3.3; markup and script are 4.x.
**Effect:** Some classes have no effect (not checked visually).
**Status:** Open

## 14. Placeholder content
**Found:** 2026-12-31
**Where:** `_js/pages/index.js`, `packages.html`, `_js/pages/package.js`
**What:** Testimonials are "Client One" to "Client Five". Waiting for real reviews from Suhad (2027-01-01). Packages are kept as they are by owner decision.
**Effect:** Site looks unfinished or reviews look invented.
**Status:** Open

## 16. Both search boxes return no results on the live site
**Found:** 2027-01-01
**Where:** navbar search (all public pages), `shop.html` product search, `server/cloudinary_proxy.php`
**What:** Both show "Search is not available right now". The search endpoint returns 503, most likely because `server/config.local.php` is missing on the server (deployment bug 1).
**Effect:** Visitors cannot search products.
**Status:** Open
