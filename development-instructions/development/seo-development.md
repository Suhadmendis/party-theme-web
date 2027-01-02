# SEO Development
Created: 2027-01-01
Last updated: 2027-01-02
**Active items: 13**

Findings are in `../reports/2027-01-01-seo-analysis-report.md`. The SEO master plan of 2027-01-02 is `docs/seo-master-plan.md`; section numbers below point to it. Steps only Suhad can do are in `suhad-steps-development.md` (Google Business Profile, Search Console, photos, prices, reviews, partners). Decisions are in `suhad-questions-development.md`.

Already on dev on 2027-01-02, so not listed: titles, meta descriptions and one H1 per public page; canonicals on public pages; LocalBusiness, Service, FAQPage, BreadcrumbList and Product data; `sitemap.xml` and the product sitemap; `robots.txt`; `http` and `www` 301 to `https://partytheme.lk`; custom 404 page; image alt text and lazy-loading; seller pages set to noindex.

---

## 5. Speed up the mobile home page
**Added:** 2027-01-01
**What:** Reduce render-blocking files, serve smaller images with width and height set, and drop unused JavaScript and CSS. Plan sections 8 and 12.
**Why:** Mobile LCP is 4.6 s; the target is 2.5 s.
**Who:** Claude
**Status:** In progress: hero preload and smaller images deployed 2027-01-02; PageSpeed mobile 74 to 77, LCP 4.5 s. Render-blocking CSS and unused code remain

## 6. Finish the service pages
**Added:** 2027-01-01
**What:** `balloon-arches.html`, `backdrops.html` and `light-up-numbers.html` were written on 2027-01-02 with existing site images and no prices; deployed and indexing requested the same day. Owner to check the wording and send real photos and rupee prices (Suhad steps 15 and 16).
**Why:** The site ranks for none of these searches.
**Who:** Suhad (wording, photos, prices), then Claude
**Status:** In progress

## 7. Event decoration page
**Added:** 2027-01-02
**What:** Add `event-decoration.html` for "event decoration Colombo", "event decorators Colombo" and "party decoration service Colombo", in the service page layout, with Service and BreadcrumbList data, footer link and sitemap entry. Plan sections 4.8 and 16.
**Why:** No page targets these searches.
**Who:** Claude, after question 2
**Status:** Pending

## 8. Balloon decorations page
**Added:** 2027-01-02
**What:** `balloon-arches.html` now targets both "balloon decorations Colombo" and "balloon arch Colombo". The plan gives each its own page (sections 4.2 and 4.3). Either split into `balloon-decorations.html` and `balloon-arches.html`, or keep one page.
**Why:** One page with two main intents ranks less well for each.
**Who:** Claude, after question 3
**Status:** Pending

## 9. Expand the service pages to the plan's outline
**Added:** 2027-01-02
**What:** The seven service pages have four or five short sections. Bring each up to the plan's outline (section 5): styles, what is included, packages and price guidance, service areas, recent work, how booking works, questions, and a WhatsApp or quote button. Only facts Suhad confirms go in.
**Why:** Thin pages rank poorly; the plan asks for substantial pages.
**Who:** Claude writes; Suhad supplies facts (Suhad steps 15 and 16)
**Status:** Pending

## 10. Guides section
**Added:** 2027-01-02
**What:** Add a guides page and article layout with Article and BreadcrumbList data, linked from the footer and sitemap. Write the plan's ten article ideas (section 6) one at a time, each linking to the matching service page and to booking.
**Why:** Articles answer research searches and pass links to the service pages.
**Who:** Claude, after question 4
**Status:** Pending

## 11. Internal links between pages
**Added:** 2027-01-02
**What:** Each service page links to related services, the matching packages, a few matching shop items and guides, with varied descriptive link text. Packages and shop link back to the service pages. Plan section 7.
**Why:** Today most links between these pages are in the footer and the home page buttons.
**Who:** Claude
**Status:** Pending

## 12. Image file names and sizes
**Added:** 2027-01-02
**What:** Use descriptive file names for site images (for example `pink-white-balloon-arch-birthday-colombo.webp`) and Cloudinary assets, serve WebP or AVIF in responsive sizes through Cloudinary, and set width and height on product card images. Plan section 8.
**Why:** File names help image search; set sizes avoid layout shift.
**Who:** Claude (site images); Suhad for renaming in Cloudinary if public IDs change
**Status:** Pending

## 13. Clear booking buttons and phone path
**Added:** 2027-01-02
**What:** Check every commercial page at phone width for one clear call to action (WhatsApp, Get a quote, View packages), the service area and booking steps, and tap sizes. Test the path search result, service page, WhatsApp. Plan sections 13 and 14.
**Why:** Search visits help only if they turn into enquiries.
**Who:** Claude
**Status:** Pending

## 14. Keep the sitemap dates current
**Added:** 2027-01-02
**What:** `sitemap.xml` is written by hand with fixed `lastmod` dates. Add a script in `tools/` (like `version-assets.js`) that rebuilds it from the public pages and their last git change, and a test that every public page is listed and no noindex page is. Plan section 1.3.
**Why:** The plan asks for a sitemap that stays correct as pages change.
**Who:** Claude
**Status:** Pending

## 15. Project and case study pages
**Added:** 2027-01-02
**What:** Pages showing real past setups (theme, place, what was used, photos), linked from the service pages. Plan sections 14 and 16.
**Why:** Real work builds trust and gives original content.
**Who:** Suhad (photos and details, Suhad step 15), then Claude
**Status:** Pending

## 16. Brand details in structured data match the site
**Added:** 2027-01-02
**What:** Check that name, phone, address and service area in the LocalBusiness data on every page match the footer and the Google Business Profile, and add Organization data with the logo. Plan sections 9 and 11.
**Why:** Google checks that business details agree everywhere.
**Who:** Claude, after Suhad step 13
**Status:** Pending

## 17. Bring docs/seo.md up to date
**Added:** 2027-01-02
**What:** `docs/seo.md` still says `robots.txt` blocks `cloudinary-structure.html` and lists only six pages in places. Update it to the current pages and point to `docs/seo-master-plan.md`.
**Why:** Out of date notes mislead later work.
**Who:** Claude
**Status:** Pending
