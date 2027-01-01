# Content and Data Bugs
Created: 2026-12-31
Last updated: 2026-12-31
**Active bugs: 8**

---

## 1. Sri Lankan currency on a New York site (owner to confirm)
**Found:** 2026-12-31
**Where:** `packages.html`, `product.html`, `_js/pages/product.js`
**What:** Prices show LKR with no thousands separator.
**Effect:** US customers see confusing prices.
**Status:** Open

## 2. Book Now uses a Sri Lankan number (owner to confirm)
**Found:** 2026-12-31
**Where:** `product.html`
**What:** WhatsApp links use a +94 number.
**Effect:** Enquiries may go to the wrong place.
**Status:** Open

## 3. Delivery fee based in Sri Lanka
**Found:** 2026-12-31
**Where:** `_js/pages/product.js`
**What:** Origin and rates are Sri Lankan; code is inactive now.
**Effect:** Wrong fees once the map works.
**Status:** Open

## 4. Packages describe other services (owner to confirm)
**Found:** 2026-12-31
**Where:** `_js/pages/package.js`
**What:** Tents, catering, DJ and AV for a balloon decor business.
**Effect:** Customers may expect services not offered.
**Status:** Open

## 5. File names and placeholders as product names
**Found:** 2026-12-31
**Where:** `_js/data/static-data.js`, `cloudinary.js`, `shop.html`
**What:** 26 file names and 22 "Product" items in sample data; nameless item shows "no". Live data not checked.
**Effect:** Unprofessional titles.
**Status:** Open

## 6. Spelling errors in product data
**Found:** 2026-12-31
**Where:** `_js/data/static-data.js`
**What:** For example "Zeebra".
**Effect:** Visible typos.
**Status:** Open

## 7. "Special Offers" has no offers
**Found:** 2026-12-31
**Where:** `index.html`, `_js/pages/index.js`
**What:** Just the first six products.
**Effect:** Misleading heading.
**Status:** Open

## 8. Two brand names (owner to confirm)
**Found:** 2026-12-31
**Where:** logo, navbar alt text, titles
**What:** "Party Theme" and "Chasing Dreams Events".
**Effect:** Visitors may be confused.
**Status:** Open
