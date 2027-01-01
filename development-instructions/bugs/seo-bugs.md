# SEO Bugs
Created: 2026-12-31
Last updated: 2026-12-31
**Active bugs: 8**

---

## 1. Products and categories have no real links
**Found:** 2026-12-31
**Where:** `index.html`, `shop.html`, `product.html`
**What:** Navigation uses click handlers; sitemap lists no products.
**Effect:** Search engines cannot find product pages.
**Status:** Open

## 2. Text exists only after JavaScript runs
**Found:** 2026-12-31
**Where:** all pages; no `v-cloak`
**What:** Raw HTML holds `{{ }}` placeholders.
**Effect:** Scrapers see braces; visitors may see them briefly.
**Status:** Open

## 3. Social tags stay generic on products
**Found:** 2026-12-31
**Where:** `_js/pages/product.js`
**What:** Twitter and `og:url` tags are not updated.
**Effect:** Shared products all look alike.
**Status:** Open

## 4. Titles and descriptions too long
**Found:** 2026-12-31
**Where:** all page heads
**What:** Titles 67 to 82 characters, descriptions 152 to 217.
**Effect:** Truncated search results.
**Status:** Open

## 5. Two homepage addresses
**Found:** 2026-12-31
**Where:** `index.html`, `sitemap.xml`
**What:** Canonical is `/index.html`; structured data uses the root.
**Effect:** Split signals.
**Status:** Open

## 6. Structured data gaps
**Found:** 2026-12-31
**Where:** `index.html` JSON-LD
**What:** No phone or street; FAQ answers differ from visible text.
**Effect:** Weaker rich results.
**Status:** Open

## 7. robots.txt hides the noindex tag
**Found:** 2026-12-31
**Where:** `robots.txt`, `cloudinary-structure.html`
**What:** Blocked page cannot be read for its noindex.
**Effect:** URL could still be indexed.
**Status:** Open

## 8. Square logo used as large social card (unconfirmed)
**Found:** 2026-12-31
**Where:** all page heads
**What:** 1000x1000 logo with `summary_large_image`.
**Effect:** Cropped previews.
**Status:** Open
