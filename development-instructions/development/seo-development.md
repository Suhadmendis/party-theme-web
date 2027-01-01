# SEO Development
Created: 2027-01-01
Last updated: 2027-01-01
**Active items: 6**

Findings are in `../reports/2027-01-01-seo-analysis-report.md`. The missing live settings file is step 1 in `suhad-steps-development.md`.

---

## 1. Ask Google to re-read the three pages
**Added:** 2027-01-01
**What:** In Search Console, URL inspection, "Request indexing" for the home, shop and packages pages.
**Why:** Google still shows the old Westchester County text.
**Status:** Pending (needs the owner's go-ahead)

## 2. Redirect to one address
**Added:** 2027-01-01
**What:** Add `.htaccess` rules sending `http://` and `www` to `https://partytheme.lk/`, with tests; then deploy.
**Why:** Four addresses serve the same pages.
**Status:** Pending

## 3. Submit the product sitemap
**Added:** 2027-01-01
**What:** Once it returns 200, submit `https://partytheme.lk/server/sitemap_products.php` in Search Console.
**Why:** Product pages are not offered to Google.
**Status:** Pending

## 4. Build up the Google Business Profile
**Added:** 2027-01-01
**What:** Ask past customers for reviews, add photos of real setups, fill in services, and decide whether to show the street address.
**Why:** Map results come above web results for local searches.
**Status:** Pending

## 5. Speed up the mobile home page
**Added:** 2027-01-01
**What:** Reduce render-blocking files, serve smaller images with width and height set, and drop unused JavaScript and CSS.
**Why:** Mobile LCP is 4.6 s; the target is 2.5 s.
**Status:** Pending

## 6. Add service pages
**Added:** 2027-01-01
**What:** A page each for balloon arches, backdrops and light-up numbers, with real photos and rupee prices; update the sitemap and `docs/seo.md`.
**Why:** The site ranks for none of these searches.
**Status:** Pending
