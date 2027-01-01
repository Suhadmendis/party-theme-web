# SEO Bugs
Created: 2026-12-31
Last updated: 2027-01-01
**Active bugs: 2**

---

## 2. Text exists only after JavaScript runs
**Found:** 2026-12-31
**Where:** all pages; no `v-cloak`
**What:** Since 2027-01-01 Vue markup is hidden until rendered (`v-cloak`) on the shop, product, quotation and footer, so visitors never see braces. Search engines that do not run JavaScript still see no product text; fixing that needs prerendering, which is a build step and needs the owner's approval.
**Effect:** Scrapers see braces; visitors may see them briefly.
**Status:** Open

## 6. Structured data gaps
**Found:** 2026-12-31
**Where:** `index.html` JSON-LD
**What:** FAQ answers were matched to the visible text on 2027-01-01. Still missing: the business phone number and street address, which only the owner can supply.
**Effect:** Weaker rich results.
**Status:** Open
