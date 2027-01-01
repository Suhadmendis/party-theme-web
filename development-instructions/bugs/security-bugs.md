# Security Bugs
Created: 2026-12-31
Last updated: 2027-01-01
**Active bugs: 6**

---

## 1. Database password committed to a public repository
**Found:** 2026-12-31
**Where:** `server/config.php`, `docs/backend-docs.md`, git history
**What:** Removed from the current files on 2027-01-01 (settings now live in the untracked `server/config.local.php`), but the old password is still in git history. Change the password and put the new one only in `config.local.php` on the server.
**Effect:** Anyone can read the credentials.
**Status:** Open

## 2. Cloudinary API secret committed to a public repository
**Found:** 2026-12-31
**Where:** `server/config.php`, `docs/backend-docs.md`, git history
**What:** Removed from the current files on 2027-01-01, but still in older commits. Regenerate the secret in Cloudinary and put it only in `config.local.php` on the server.
**Effect:** Anyone can get full Admin API access, including deleting assets.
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

## 16. Maps API key in page source (restriction unconfirmed)
**Found:** 2026-12-31
**Where:** `product.html`
**What:** Key is public; its referrer and API limits cannot be checked from here.
**Effect:** If unrestricted, others can run up charges.
**Status:** Open
