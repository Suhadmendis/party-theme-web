# Suhad Steps Development
Created: 2027-01-01
Last updated: 2027-01-01
**Active items: 9**

> Steps Claude cannot do alone. Grouped by what is needed. Decisions are in `suhad-questions-development.md`.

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
**What:** Create a Resend API key, verify the sending domain, and set `RESEND_API_KEY`, `FROM_EMAIL`, `REPLY_TO_EMAIL` (a mailbox someone reads) and `CURRENCY_CODE` in `config.local.php`.
**Who:** Suhad (Resend account)
**Status:** Pending

## 5. Check how the live database stores dates (quotation bug 25)
**Added:** 2027-01-01
**What:** In phpMyAdmin, check whether `quotations.created_at` and `last_sent_at` are DATETIME or TIMESTAMP and which time zone the server uses, and tell Claude. Also compare the live tables with `database/schema.sql`.
**Who:** Suhad (database access)
**Status:** Pending

## Needs a computer with internet access

## 6. Add integrity hashes to CDN scripts and styles (security bug 11)
**Added:** 2027-01-01
**What:** This cloud session cannot reach the CDNs to compute the hashes. On the Mac, compute `sha384` for the Bootstrap bundle, Font Awesome, flatpickr and Google Fonts files and add `integrity` and `crossorigin` to each tag (or host the files locally).
**Who:** Suhad's computer (or an agent on it)
**Status:** Pending

## 7. Replace the Vue development build (performance bug 5)
**Added:** 2027-01-01
**What:** Download `vue.min.js` 2.7.16 and replace `_js/vendor/vue.js` (the tests compile templates with it; keep a copy of the full build for the tests or point them at the new file).
**Who:** Suhad's computer (or an agent on it)
**Status:** Pending

## Needs a browser on the live site (Claude in Chrome)

## 8. Check the Cloudinary replies and layout after deploying (website bugs 6 and 13)
**Added:** 2027-01-01
**What:** After deploying dev, open a product page and the shop to confirm names and descriptions come back from Cloudinary, and look for layout problems from the Bootstrap 4 markup on the Bootstrap 5.3 stylesheet.
**Who:** Claude in Chrome
**Status:** Pending

## 9. Switch the content security policy to enforcing (security bug 13)
**Added:** 2027-01-01
**What:** Browse the live site with the console open. If the report-only policy in `.htaccess` reports nothing, rename the header to `Content-Security-Policy`.
**Who:** Claude in Chrome
**Status:** Pending
