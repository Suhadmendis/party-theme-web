# Website Bugs
Created: 2026-12-31
Last updated: 2027-01-01
**Active bugs: 4**

---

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
