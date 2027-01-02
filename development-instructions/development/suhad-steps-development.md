# Suhad Steps Development
Created: 2027-01-01
Last updated: 2027-01-02
**Active items: 15**

> Steps Claude cannot do alone. Grouped by what is needed. Owner decisions of 2027-01-01 are in `../reports/2027-01-01-bug-fix-report.md`.

---

## Needs Suhad (server and accounts)

## 2. Change the database password (security bug 1)
**Added:** 2027-01-01
**What:** The old password is in public git history. Change it in cPanel and put the new one only in `config.local.php`.
**Who:** Suhad (cPanel)
**Status:** Pending

## 3. Regenerate the Cloudinary API secret (security bug 2)
**Added:** 2027-01-01
**What:** The old secret is in public git history. Regenerate it in Cloudinary and put it only in `config.local.php`. Optionally also delete the old Google Maps key, which is in history but no longer used.
**Who:** Suhad (Cloudinary and Google accounts)
**Status:** Pending

## 4. Set up quotation email (quotation bug 5)
**Added:** 2027-01-01
**What:** Create a Resend API key, verify the sending domain, and set `RESEND_API_KEY`, `FROM_EMAIL`, `REPLY_TO_EMAIL` (a mailbox someone reads) and `CURRENCY_CODE` (`LKR`) in `config.local.php`.
**Who:** Suhad (Resend account)
**Status:** Pending

## 5. Check how the live database stores dates (quotation bug 25)
**Added:** 2027-01-01
**What:** In phpMyAdmin, check whether `quotations.created_at` and `last_sent_at` are DATETIME or TIMESTAMP and which time zone the server uses, and tell Claude. Also compare the live tables with `database/schema.sql`.
**Who:** Suhad (database access)
**Status:** Pending

## Needs a browser on the live site (Claude in Chrome)

## 6. Check the layout after deploying (website bug 13)
**Added:** 2027-01-01
**What:** After deploying dev, look for layout problems from the Bootstrap 4 markup on the Bootstrap 5.3 stylesheet.
**Who:** Claude in Chrome
**Status:** Pending

## 7. Switch the content security policy to enforcing (security bug 13)
**Added:** 2027-01-01
**What:** No violations were seen locally on 2027-01-01 (home, shop, product, packages, login; not the seller pages). Browse the live site with the console open. If the report-only policy in `.htaccess` reports nothing, rename the header to `Content-Security-Policy`.
**Who:** Claude in Chrome
**Status:** Pending

## Content from Suhad

## 8. Update the company row in the live database
**Added:** 2027-01-01
**What:** Run `database/update-company-2027-01-01.sql` in phpMyAdmin. Until then the live footer still shows the old New York details. Do the same on the local database.
**Who:** Suhad (database access)
**Status:** Pending

## 9. Send real customer reviews (website bug 14)
**Added:** 2027-01-01
**What:** Send real customer messages and the names they allow. The placeholder review section was removed on 2027-01-02; Claude adds a new one with the real messages.
**Who:** Suhad
**Status:** Pending

## 10. Check package and product prices are in rupees
**Added:** 2027-01-01
**What:** Confirm the package prices in `_js/pages/package.js` and the Cloudinary `amount` values are correct LKR amounts. Since 2027-01-02 only products with an `amount` get Product data, so only those can show a price in Google; add an `amount` to each product that has a fixed rental price.
**Who:** Suhad
**Status:** Pending

## Monitoring

## 12. Microsoft Clarity
**Added:** 2027-01-01
**What:** Sign in to Clarity and create a project; its ID goes in `CLARITY_PROJECT_ID` in `_js/integrations/tracking.js`. Add a short privacy page first, as Clarity records visits. `whatsapp_click` was marked as a key event on 2027-01-02.
**Who:** Suhad (sign-in), then Claude
**Status:** Pending

## SEO (from `docs/seo-master-plan.md`, added 2027-01-02)

## 13. Build up the Google Business Profile
**Added:** 2027-01-01 (moved from `seo-development.md` item 4 on 2027-01-02)
**What:** Fill in the business name, service area, phone, website, hours, category and services exactly as the site shows them; add photos of real setups and regular updates; decide whether to show the street address. After each event, send the customer the review link, so reviews build up over time. Never buy reviews. Plan section 9.
**Why:** Map results come above web results for local searches.
**Who:** Suhad (Google account)
**Status:** Pending

## 14. Check Search Console each month
**Added:** 2027-01-02
**What:** Look at page indexing errors, Core Web Vitals, manual actions and security issues, and export the queries and pages report. Send Claude the queries at positions 4 to 20 and those with many impressions but few clicks; Claude then improves those pages' titles, descriptions and content. Plan sections 1.2 and 15.
**Who:** Suhad (Google account), then Claude
**Status:** Pending

## 15. Send real photos of past work
**Added:** 2027-01-02
**What:** Original photos of setups for each service (birthday, balloon arches, backdrops, light-up numbers, baby shower, gender reveal, bride to be, events), each with a line on the theme, colours and place. Claude names, sizes and places them. Plan sections 8 and 14.
**Who:** Suhad
**Status:** Pending

## 16. Send prices, inclusions and service areas for the service pages
**Added:** 2027-01-02
**What:** For each service: starting price or range in LKR (or say prices stay off the site), what is included, areas served and any delivery charge, how far ahead to book. Claude writes these into the pages. Plan sections 4 and 14.
**Who:** Suhad
**Status:** Pending

## 17. Build local partnerships and links
**Added:** 2027-01-02
**What:** Reach out to event and wedding planners, photographers, venues and Sri Lankan event directories with real editorial value, and ask to be listed or linked. Avoid paid link schemes and mass directory submissions. Claude can draft the messages. Plan sections 9 and 10.
**Who:** Suhad
**Status:** Pending
