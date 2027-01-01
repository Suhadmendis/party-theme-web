# Bug Fix Report, 2027-01-01
Branch: bug-fixes (made from dev at 6fde8f0), merged into dev after every batch. main was not touched.

## Result
113 of the 134 bugs from the 2026-12-31 search are fixed, plus 1 new calendar bug found in Chrome on 2027-01-01 (114 of 135). 21 remain open; all of them need Suhad (see below).

| File | Was | Open now |
|------|-----|----------|
| `security-bugs.md` | 16 | 4 |
| `quotation-bugs.md` | 27 | 2 |
| `website-bugs.md` | 25 | 4 |
| `performance-bugs.md` | 13 | 1 |
| `ui-responsive-bugs.md` | 14 | 0 (deleted) |
| `accessibility-bugs.md` | 9 | 0 (deleted) |
| `content-bugs.md` | 8 | 4 |
| `seo-bugs.md` | 8 | 2 |
| `deployment-bugs.md` | 7 | 1 |
| `privacy-bugs.md` | 5 | 3 |
| `documentation-bugs.md` | 2 | 0 (deleted) |

New bug, fixed: the product page booking calendar cut off the Saturday column at 320 to 390px wide (flatpickr's fixed-width day grid). The calendar now takes the available width and each day is a seventh of the row.

## Batches (all merged into dev)
1. `9fc02bd` backend security, catalogue proxy, quotation server logic (32)
2. `c616e76` quotation page (18)
3. `7838413` product and shop pages, loading, sitemap, server rules (36)
4. `3043c0e` accessibility, layout, packages, SEO tags, schema and tools (25)
5. this batch: documentation (2) and the new calendar bug (1)

## Still open (all need Suhad)
- Decisions, asked in `../development/suhad-questions-development.md`: content 1, 2, 4, 8; website 14, 15; privacy 1, 4, 5; deployment 1; SEO 2, 6.
- Server and accounts, in `../development/suhad-steps-development.md`: security 1, 2; quotation 5, 25.
- A computer with internet access: security 11, performance 5.
- A browser on the live site: website 6, 13; security 13.

## Before deploying dev
Create `server/config.local.php` on the server (step 1 in `suhad-steps-development.md`). Existing seller sessions end once, because tokens are now stored hashed; sellers log in again.

## How checked
- `php tests/php/run.php`: 15 backend tests pass.
- `node --test tests/js/*.test.js`: 34 frontend tests pass, including a Vue template compile check of every page.
- Endpoints were run with PHP's built-in server without a database, to check error replies and type checks. Nothing ran against the live database, Cloudinary or Resend, and layout was not checked in a browser from this session. MySQL syntax in `database/schema.sql` was not run.
- Colour changes for contrast: teal backgrounds and text, the WhatsApp green and white-on-pink buttons are darker. Suhad can revert them in `_css/test.css` and the page CSS files.

## Follow-up: pending steps done on the Mac

- Integrity hashes added to Bootstrap, Font Awesome and flatpickr (security bug 11). Each file matched on two CDNs before hashing. Google Tag Manager and Google Fonts have none: they send different files per request or browser.
- Pages now load `vue.min.js` 2.7.16; the tests use the full build in `tests/vendor/` (performance bug 5).
- Removed `curl_close()`: on PHP 8.5 its deprecation warning was printed before the JSON and broke the local catalogue.
- Website bug 6 checked locally against the Cloudinary account: product names and descriptions come back.
- Checked in Chrome with the security policy enforced locally: home, shop, product, packages and login, no violations. Seller pages and phone width were not checked.

## Owner decisions (2027-01-01) and what was done

1. Currency is LKR. Defaults changed; product and package prices have thousands separators.
2. The business is in Havelock Town, Colombo, not New York. Text, SEO tags, structured data, company fallback and quotation email changed. "Colombo and surrounding areas" as the coverage was Claude's wording.
3. WhatsApp number is 076 3755 585.
4. Brand name is Party Theme everywhere.
5. Packages are kept as they are (tents, catering, DJ and AV are offered).
6. Reviews: real ones to be sent; the section is unchanged until then. Invented reviews were not written.
7. The "biodegradable" and eco-friendly wording and its FAQ entry are removed.
8. Privacy Policy and Terms links are left as they are, by owner decision.
9. Analytics removed from seller pages.
10. Netlify is not used; the local `.netlify/` link was removed. The Netlify site was not touched.
11. No prerender build step for now.
12. Only the area is shown, no street address.
13. `images/image-decor.jpg` removed and replaced by `images/package_image.webp`. It remains in git history.
