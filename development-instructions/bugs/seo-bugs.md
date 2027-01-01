# SEO Bugs
Created: 2026-12-31
Last updated: 2027-01-01
**Active bugs: 4**

---

## 2. Text exists only after JavaScript runs
**Found:** 2026-12-31
**Where:** all pages; no `v-cloak`
**What:** Raw HTML holds `{{ }}` placeholders.
**Effect:** Scrapers see braces; visitors may see them briefly.
**Status:** Open

## 4. Titles and descriptions too long
**Found:** 2026-12-31
**Where:** all page heads
**What:** Titles 67 to 82 characters, descriptions 152 to 217.
**Effect:** Truncated search results.
**Status:** Open

## 6. Structured data gaps
**Found:** 2026-12-31
**Where:** `index.html` JSON-LD
**What:** No phone or street; FAQ answers differ from visible text.
**Effect:** Weaker rich results.
**Status:** Open

## 8. Square logo used as large social card (unconfirmed)
**Found:** 2026-12-31
**Where:** all page heads
**What:** 1000x1000 logo with `summary_large_image`.
**Effect:** Cropped previews.
**Status:** Open
