# Website Bugs
Created: 2026-12-31
Last updated: 2026-12-31
**Active bugs: 25**

---

## 1. Public buttons lead to a seller-only page
**Found:** 2026-12-31
**Where:** `index.html`, `_js/pages/auth-guard.js`, `sitemap.xml`
**What:** "Inquire Now" and "Quotation" point to `quotation.html`, which redirects visitors home.
**Effect:** Customers cannot send an enquiry from these buttons.
**Status:** Open

## 2. Package descriptions invisible
**Found:** 2026-12-31
**Where:** `packages.html`, `_css/package.css`
**What:** Card has `text-white` and a white background.
**Effect:** Description text cannot be seen (from code, not checked visually).
**Status:** Open

## 3. Unknown product shows a different one
**Found:** 2026-12-31
**Where:** `_js/integrations/cloudinary.js` `fetchProductById`
**What:** Falls back to the first sample product.
**Effect:** Visitor can press Book Now for the wrong item.
**Status:** Open

## 4. Upstream failure returns an empty success
**Found:** 2026-12-31
**Where:** `server/cloudinary_proxy.php`
**What:** A cURL failure does not set an error status.
**Effect:** Shop can show nothing instead of the fallback.
**Status:** Open

## 5. Only 50 products per folder
**Found:** 2026-12-31
**Where:** `server/cloudinary_proxy.php`
**What:** `next_cursor` is not followed.
**Effect:** Later products never appear.
**Status:** Open

## 6. Single product request may be wrong (unconfirmed)
**Found:** 2026-12-31
**Where:** `server/cloudinary_proxy.php`
**What:** Uses POST for `by_asset_ids` without metadata; folder listing may ignore `with_field`. Needs a live check.
**Effect:** Missing names and descriptions, or the sample product.
**Status:** Open

## 7. Google Maps callback missing
**Found:** 2026-12-31
**Where:** `product.html`, `_js/pages/product.js`
**What:** `initMap` is a Vue method, not a global, and there is no `#map` element.
**Effect:** Console error; delivery fee text never appears.
**Status:** Open

## 8. Copy Link does nothing
**Found:** 2026-12-31
**Where:** `product.html`
**What:** No handler. Facebook share sends the image URL, not the page.
**Effect:** Share buttons do not work as expected.
**Status:** Open

## 9. Search boxes dead or reload the page
**Found:** 2026-12-31
**Where:** all navbars, `shop.html`
**What:** Navbar search has no handler; forms lack `@submit.prevent`.
**Effect:** Pressing Enter clears the shop search.
**Status:** Open

## 10. Folder switching race
**Found:** 2026-12-31
**Where:** `_js/pages/script.js`
**What:** A slow earlier reply is not discarded.
**Effect:** Products shown under the wrong category tab.
**Status:** Open

## 11. Brand assets not filtered outside the shop
**Found:** 2026-12-31
**Where:** `_js/pages/index.js`, quotation search
**What:** The "My Brand" filter exists only in the shop.
**Effect:** Logo files may show as products.
**Status:** Open

## 12. Past event dates allowed
**Found:** 2026-12-31
**Where:** `_js/pages/product.js`
**What:** Date picker has no minimum.
**Effect:** Bookings can be requested for past dates.
**Status:** Open

## 13. Bootstrap version mismatch
**Found:** 2026-12-31
**Where:** all pages
**What:** Local CSS is 5.3.3; markup and script are 4.x.
**Effect:** Some classes have no effect (not checked visually).
**Status:** Open

## 14. Placeholder content
**Found:** 2026-12-31
**Where:** `_js/pages/index.js`, `packages.html`, `_js/pages/package.js`
**What:** Testimonials are "Client One" to "Client Five"; every package shows the same design and size. Owner to confirm.
**Effect:** Site looks unfinished or reviews look invented.
**Status:** Open

## 15. Privacy and Terms links empty
**Found:** 2026-12-31
**Where:** all footers
**What:** `href="#"`.
**Effect:** Links go nowhere.
**Status:** Open

## 16. Product pages share one canonical URL
**Found:** 2026-12-31
**Where:** `product.html`, `_js/pages/product.js`, `sitemap.xml`
**What:** Canonical is not updated per product; sitemap lists bare `product.html`.
**Effect:** Search engines treat products as duplicates.
**Status:** Open

## 17. Packages page has no way to book or enquire
**Found:** 2026-12-31
**Where:** `packages.html`
**What:** No button or link on any package; `GoTo` is unused.
**Effect:** Customer reaches a dead end.
**Status:** Open

## 18. Book Now message does not name the product
**Found:** 2026-12-31
**Where:** `product.html`
**What:** Sends only an image URL and date, partly encoded.
**Effect:** Business must identify the item from a photo.
**Status:** Open

## 19. Shop search limited to 10 results
**Found:** 2026-12-31
**Where:** `server/cloudinary_proxy.php` `search`, `_js/pages/script.js`
**What:** Same cap as autocomplete; tab counts use these 10.
**Effect:** Matches are missing and counts are wrong.
**Status:** Open

## 20. Old shop search reply can overwrite the view
**Found:** 2026-12-31
**Where:** `_js/pages/script.js` `performSearch`
**What:** No stale-reply guard. Reproduced.
**Effect:** Old results stay under an empty or new search.
**Status:** Open

## 21. No empty or loading state in the shop
**Found:** 2026-12-31
**Where:** `shop.html`, `_js/pages/script.js`
**What:** No "no results"; old products stay while a new folder loads.
**Effect:** Blank or misleading grid.
**Status:** Open

## 22. Non-JSON reply breaks footer and empties shop
**Found:** 2026-12-31
**Where:** `_js/integrations/api.js`, `cloudinary.js`
**What:** A 200 reply that is not JSON skips both fallbacks. Seen on the static server.
**Effect:** Footer errors; shop shows only the search box.
**Status:** Open

## 23. Related products repeated and slow to appear
**Found:** 2026-12-31
**Where:** `_js/pages/product.js` `maximizeProducts`, `_css/index.css`
**What:** Items repeat to fill 20 slots; animation starts off screen (delay calculated, not timed).
**Effect:** Duplicates and a blank strip.
**Status:** Open

## 24. "Email Us" does nothing
**Found:** 2026-12-31
**Where:** all footers, `_js/integrations/api.js`
**What:** Fallback email is empty. Live value unknown.
**Effect:** No way to email.
**Status:** Open

## 25. Fallback footer flashes on every load
**Found:** 2026-12-31
**Where:** `_js/pages/footer.js`
**What:** Fallback company details are the initial data.
**Effect:** Wrong address shows briefly.
**Status:** Open
