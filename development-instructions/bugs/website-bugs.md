# Website Bugs
Created: 2026-12-31
Last updated: 2027-01-02
**Active bugs: 11**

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

## 17. Two search boxes on the shop page
**Found:** 2027-01-01
**Where:** `shop.html`
**What:** The navbar search and the shop search sit on the same page and do the same thing. Suggested: hide the navbar one on this page (owner to confirm).
**Effect:** Confusing for visitors.
**Status:** Open

## 18. Review arrows look like broken grey boxes
**Found:** 2027-01-02
**Where:** `_css/testimonial.css`, `index.html` reviews
**What:** The arrow buttons keep the browser default grey background and border, with pale grey arrows.
**Effect:** Looks unfinished; arrows are hard to see.
**Status:** Open

## 19. "Request a Quote" step describes a feature visitors do not have
**Found:** 2027-01-02
**Where:** `index.html`, "How It Works"
**What:** It says to select items and send a quotation request. There is no selection or request; quotations are seller only. Booking is by WhatsApp.
**Effect:** Visitors look for a button that does not exist.
**Status:** Open

## 20. Product page shows no price and no note when a price is missing
**Found:** 2027-01-02
**Where:** `product.html`
**What:** In the local catalogue check, 152 of 219 products had no `amount` (all Animals, Props, Cake Stands). The price line is just left out.
**Effect:** Visitors cannot tell what the item costs or that they should ask.
**Status:** Open

## 21. Plural search words find fewer products
**Found:** 2027-01-02
**Where:** `server/cloudinary_proxy.php` search
**What:** "backdrop" returned 75 results, "backdrops" 23.
**Effect:** Visitors miss products.
**Status:** Open

## 22. Empty "Other" category is shown
**Found:** 2027-01-02
**Where:** `shop.html`
**What:** The tab opens to "No products in this category yet."
**Effect:** Dead end.
**Status:** Open

## 23. Category counts appear only after a tab is opened
**Found:** 2027-01-02
**Where:** `shop.html`, `_js/pages/script.js`
**What:** Some tabs show a number and others do not.
**Effect:** Looks inconsistent.
**Status:** Open

## 24. Broken product link goes to the shop with no message
**Found:** 2027-01-02
**Where:** `_js/pages/product.js`
**What:** An unknown `asset_id` silently redirects to `shop.html`.
**Effect:** Visitors with an old shared link do not know the item is gone.
**Status:** Open
