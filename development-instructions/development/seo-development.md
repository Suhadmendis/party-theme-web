# SEO Development
Created: 2027-01-01
Last updated: 2027-01-02
**Active items: 5**

Findings are in `../reports/2027-01-01-seo-analysis-report.md`. The missing live settings file is step 1 in `suhad-steps-development.md`.

---

## 2. Redirect to one address
**Added:** 2027-01-01
**What:** Add `.htaccess` rules sending `http://` and `www` to `https://partytheme.lk/`, with tests; then deploy.
**Why:** Four addresses serve the same pages.
**Status:** Rule and test written 2027-01-02; waiting for deploy, then check all four addresses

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
**Status:** In progress: hero preload and smaller images written 2027-01-02, not deployed. Re-run PageSpeed after deploy; render-blocking CSS and unused code remain

## 6. Finish the service pages
**Added:** 2027-01-01
**What:** `balloon-arches.html`, `backdrops.html` and `light-up-numbers.html` were written on 2027-01-02 with existing site images and no prices. Owner to check the wording, send real photos and rupee prices, then deploy, request indexing and update `docs/seo.md`.
**Why:** The site ranks for none of these searches.
**Status:** In progress
