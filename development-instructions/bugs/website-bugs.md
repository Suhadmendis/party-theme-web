# Website Bugs
Created: 2026-12-31
Last updated: 2027-01-01
**Active bugs: 7**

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

## 6. Single product request may be wrong (unconfirmed)
**Found:** 2026-12-31
**Where:** `server/cloudinary_proxy.php`
**What:** Changed on 2027-01-01 to GET with `metadata=true` for single products and folder listings. Needs a check against the live Cloudinary account that names and descriptions now come back.
**Effect:** Missing names and descriptions, or the sample product.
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

## 17. Packages page has no way to book or enquire
**Found:** 2026-12-31
**Where:** `packages.html`
**What:** No button or link on any package; `GoTo` is unused.
**Effect:** Customer reaches a dead end.
**Status:** Open
