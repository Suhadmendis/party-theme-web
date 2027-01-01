# Security Bugs
Created: 2026-12-31
Last updated: 2026-12-31
**Active bugs: 16**

---

## 1. Database password committed to a public repository
**Found:** 2026-12-31
**Where:** `server/config.php`, `docs/backend-docs.md`, git history
**What:** Live database host, user and password are tracked. Change the password; deleting lines is not enough.
**Effect:** Anyone can read the credentials.
**Status:** Open

## 2. Cloudinary API secret committed to a public repository
**Found:** 2026-12-31
**Where:** `server/config.php`, `docs/backend-docs.md`, git history
**What:** Admin API key and secret are tracked, and also in older commits. Regenerate the secret.
**Effect:** Anyone can get full Admin API access, including deleting assets.
**Status:** Open

## 3. Script injection and open redirect on seller login
**Found:** 2026-12-31
**Where:** `_js/pages/seller-login.js`
**What:** The `?redirect=` value goes into `window.location.href` unchecked.
**Effect:** A crafted link can run script on the site and read the session token, or send the seller to another site.
**Status:** Open

## 4. Cloudinary proxy open to anyone
**Found:** 2026-12-31
**Where:** `server/cloudinary_proxy.php`
**What:** No login check on any action, including `raw_assets`; CORS allows any origin.
**Effect:** Outsiders can list asset data and use up the API rate limit.
**Status:** Open

## 5. Deactivated sellers keep access
**Found:** 2026-12-31
**Where:** `server/lib/auth.php` `current_seller()`
**What:** Token lookup does not check `status`; only login does.
**Effect:** A disabled seller can use quotations until the token expires (30 days).
**Status:** Open

## 6. Values not escaped in quotation email
**Found:** 2026-12-31
**Where:** `server/send_quotation.php`; also `supabase/functions/send-quotation/index.ts`
**What:** `customer_name` is put into HTML raw. The old Supabase function escapes nothing.
**Effect:** Links or markup can be injected into mail from the business address.
**Status:** Open

## 7. Search text inserted into Cloudinary expression
**Found:** 2026-12-31
**Where:** `server/cloudinary_proxy.php` (`search`)
**What:** The query is concatenated without escaping.
**Effect:** The filter can be changed; punctuated searches may fail or return wrong results.
**Status:** Open

## 8. No login rate limit
**Found:** 2026-12-31
**Where:** `server/auth.php`
**What:** Password attempts are unlimited; a non-string email causes a 500.
**Effect:** Password guessing is possible unless the host limits it.
**Status:** Open

## 9. Company endpoint returns every column
**Found:** 2026-12-31
**Where:** `server/company.php`
**What:** `SELECT *` with no login.
**Effect:** Internal fields such as the quotation counter are public.
**Status:** Open

## 10. Seller name inserted with innerHTML
**Found:** 2026-12-31
**Where:** `_js/pages/auth-guard.js`
**What:** Name is not escaped. Low risk: the business creates sellers.
**Effect:** Markup in a seller name would run in the page.
**Status:** Open

## 11. CDN scripts load without integrity checks
**Found:** 2026-12-31
**Where:** all `*.html`, including login and quotation
**What:** No `integrity` on jQuery, Popper, Bootstrap or Font Awesome.
**Effect:** A tampered CDN file could read the password and session token.
**Status:** Open

## 12. Flatpickr version not pinned
**Found:** 2026-12-31
**Where:** `product.html`
**What:** Loads whatever release is latest.
**Effect:** A bad release reaches the site with no code change.
**Status:** Open

## 13. No security headers or content security policy
**Found:** 2026-12-31
**Where:** repository has no server header config
**What:** No CSP, frame protection, HSTS, nosniff or no-store on API replies. The host may add some (unconfirmed).
**Effect:** No second defence against script injection; framing and caching risks.
**Status:** Open

## 14. Failed logout leaves the token valid
**Found:** 2026-12-31
**Where:** `_js/integrations/api.js` `signOutSeller`, `_js/pages/auth-guard.js`
**What:** Local session is cleared, the error is rethrown and not caught.
**Effect:** Page looks logged in, no message, server token lives up to 30 days.
**Status:** Open

## 15. Session tokens never purged and stored unhashed
**Found:** 2026-12-31
**Where:** `server/auth.php`, `server/lib/auth.php`
**What:** Only explicit logout deletes a token. A cleanup job outside the repository is possible.
**Effect:** Table grows; a database leak exposes usable tokens.
**Status:** Open

## 16. Maps API key in page source (restriction unconfirmed)
**Found:** 2026-12-31
**Where:** `product.html`
**What:** Key is public; its referrer and API limits cannot be checked from here.
**Effect:** If unrestricted, others can run up charges.
**Status:** Open
