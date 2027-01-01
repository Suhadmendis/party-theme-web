# Security Bugs
Created: 2026-12-31
Last updated: 2027-01-01
**Active bugs: 4**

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

## 13. No security headers or content security policy
**Found:** 2026-12-31
**Where:** repository has no server header config
**What:** Added on 2027-01-01: `.htaccess` now sets frame protection, HSTS, nosniff and referrer policy, API replies send no-store, and a content security policy runs in report-only mode. Still open: switch the policy to enforcing once the live site shows no reports (needs a browser check on the live site).
**Effect:** No second defence against script injection; framing and caching risks.
**Status:** Open
