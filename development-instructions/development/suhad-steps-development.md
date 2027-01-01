# Suhad Steps Development
Created: 2027-01-01
Last updated: 2027-01-01
**Active items: 12**

> Steps Claude cannot do alone. Grouped by what is needed. Owner decisions of 2027-01-01 are in `../reports/2027-01-01-bug-fix-report.md`.

---

## Needs Suhad (server and accounts)

## 1. Create server/config.local.php on the live server before the next deploy
**Added:** 2027-01-01
**What:** Database, Cloudinary and Resend settings are no longer in `server/config.php`. Copy `server/config.local.example.php` to `server/config.local.php` on the server and fill in the real values. Without it the live site cannot reach the database or Cloudinary.
**Who:** Suhad (server access)
**Status:** Pending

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
**What:** Send real customer messages and the names they allow. Claude puts them in place of the "Client One" to "Client Five" entries.
**Who:** Suhad
**Status:** Pending

## 10. Check package and product prices are in rupees
**Added:** 2027-01-01
**What:** Confirm the package prices in `_js/pages/package.js` and the Cloudinary `amount` values are correct LKR amounts.
**Who:** Suhad
**Status:** Pending

## Monitoring

## 11. Verify partytheme.lk in Google Search Console
**Added:** 2027-01-01
**What:** In cPanel (Zone Editor) add a TXT record on `partytheme.lk` with the value `google-site-verification=Gol0nFewcOMJaZMQK2cMvrqek5W0OhI1iebWKlGvivg`, then press Verify in Search Console and submit `sitemap.xml` and `server/sitemap_products.php`.
**Who:** Suhad (cPanel), then Claude in Chrome
**Status:** Pending

## 12. Microsoft Clarity and key events
**Added:** 2027-01-01
**What:** Sign in to Clarity and create a project; its ID goes in `CLARITY_PROJECT_ID` in `_js/integrations/tracking.js`. Add a short privacy page first, as Clarity records visits. After deploy, mark `whatsapp_click` as a key event in Analytics (property `party-theme`, `G-9GWWDEJLHQ`).
**Who:** Suhad (sign-in), then Claude
**Status:** Pending
