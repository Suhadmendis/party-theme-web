# Deployment and Configuration Bugs
Created: 2026-12-31
Last updated: 2026-12-31
**Active bugs: 7**

---

## 1. PHP backend cannot run on Netlify
**Found:** 2026-12-31
**Where:** `.netlify/state.json`, `server/`
**What:** A Netlify site is linked; Netlify does not run PHP. Whether anything was deployed is unconfirmed.
**Effect:** Login and quotations fail, and `config.php` could be downloaded as text.
**Status:** Open

## 2. Internal files are not blocked from the web
**Found:** 2026-12-31
**Where:** `docs/`, `CLAUDE.md`, `ROADMAP.md`, `development-instructions/`, `.git/`, `.netlify/`, `supabase/`
**What:** No server rule blocks them; `robots.txt` does not restrict access. Server setup unconfirmed.
**Effect:** Secrets and bug lists could be downloaded if the folder is deployed as is.
**Status:** Open

## 3. No database schema in the repository
**Found:** 2026-12-31
**Where:** `server/*.php`
**What:** No SQL file for the six tables the code uses.
**Effect:** Backend cannot be rebuilt or run locally.
**Status:** Open

## 4. Local runs use the remote database
**Found:** 2026-12-31
**Where:** `server/config.php`
**What:** One hardcoded host, no local setting. That it is production is inferred.
**Effect:** Local tests can change real data.
**Status:** Open

## 5. Authorization header may be dropped (unconfirmed)
**Found:** 2026-12-31
**Where:** `server/lib/auth.php`
**What:** Some Apache CGI setups do not pass it to PHP.
**Effect:** Every request after login returns 401.
**Status:** Open

## 6. Absolute /server paths
**Found:** 2026-12-31
**Where:** `_js/integrations/api.js`, `cloudinary.js`
**What:** Paths assume the site is at the domain root.
**Effect:** Breaks when served from a subfolder.
**Status:** Open

## 7. Company fallback has another country's address
**Found:** 2026-12-31
**Where:** `_js/integrations/api.js`
**What:** Colombo address and Sri Lankan phone with state NY.
**Effect:** Wrong contact details shown when the backend is unreachable.
**Status:** Open
