# SEO Analysis Report, 2027-01-01
Branch: dev at 12f828e. Site checked: https://partytheme.lk (live). No code or account settings were changed.

## Result
The page basics are good (PageSpeed SEO 100), but partytheme.lk did not appear for any of the four service searches checked. Google still shows the old New York (Westchester County) text, and the live catalogue is still returning errors.

## Rankings (google.lk, first results page only)
Checked from a signed-in browser with personalisation turned off in the URL (`pws=0`); results can differ for other people.

| Search | partytheme.lk | Seen instead |
|--------|---------------|--------------|
| site:partytheme.lk | 3 pages indexed: home, shop, packages | |
| party theme colombo | not in web results | thepartyvibes, elegantdecos, jiggles |
| balloon decoration colombo | not found | twinklesandtassels, balloonsgalore, jiggles |
| party decor rental colombo | not found | eventrentals.lk, rentstuffs, thepartyvibes |
| balloon arch rental colombo | not found | eventrentals.lk, rentitem, kidsjump4joy, lumosevents |
| backdrop rental sri lanka | not found | rentstuffs, eventrentals.lk, ziyoparty |
| "party theme" havelock road | packages page listed | jiggles |
| partytheme | Google searches "party theme" instead; the owner's Business Profile card is shown | party idea articles |

The site was also absent from the map results for the service searches.

## Problems, most serious first
1. **Old text in Google.** Home and shop snippets say "Westchester County". The home title does too. The packages snippet shows `{{ package.packageName }}` and "Cloudinary Folder Structure". The live pages are already correct; Google has not re-read them.
2. **Live server settings missing.** `server/cloudinary_proxy.php`, `server/company.php` and `server/sitemap_products.php` return 503. The shop shows sample data and no product page is offered to Google. See step 1 in `../development/suhad-steps-development.md`.
3. **Only one sitemap in Search Console.** `sitemap.xml` (3 pages, read successfully). The product sitemap is not submitted.
4. **Weak Business Profile.** It exists (545 views, category "Party equipment rental service", correct phone and website) but shows no rating or reviews. Competitors in the map results have 25 to 185 reviews. It shows a full street address; the site shows the area only.
5. **Four addresses serve the site.** `http://`, `https://`, `www` and non-`www` all return 200 with no redirect. Canonical tags reduce the harm.
6. **Mobile speed.** PageSpeed mobile: Performance 74, LCP 4.6 s, FCP 3.0 s, Speed Index 5.4 s, TBT 0 ms, CLS 0. Suggested: render-blocking requests (450 ms), image delivery (130 KiB), unused JavaScript (77 KiB) and CSS (44 KiB). The server's first byte took about 1 s from this machine.
7. **Little content to rank.** Three indexable pages plus products; no page for a single service (balloon arches, backdrops, light-up numbers). Reviews are still "Client One" to "Client Five".

## What is already good
Unique titles and descriptions, canonical tags, Open Graph tags, LocalBusiness and FAQ structured data, robots.txt, a real 404 page, HTTPS with HSTS, noindex on seller login and quotation pages. PageSpeed: Accessibility 95, Best Practices 96, SEO 100.

## Not checked
Search Console performance and indexing data (still "Processing data"), backlinks, results past the first page, keyword search volumes, desktop speed.

## Next
Open work is in `../development/seo-development.md`.
