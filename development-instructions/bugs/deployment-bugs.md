# Deployment and Configuration Bugs
Created: 2026-12-31
Last updated: 2027-01-01
**Active bugs: 2**

---

## 1. PHP backend cannot run on Netlify
**Found:** 2026-12-31
**Where:** `.netlify/state.json`, `server/`
**What:** A Netlify site is linked; Netlify does not run PHP. Whether anything was deployed is unconfirmed.
**Effect:** Login and quotations fail, and `config.php` could be downloaded as text.
**Status:** Open

## 3. No database schema in the repository
**Found:** 2026-12-31
**Where:** `server/*.php`
**What:** No SQL file for the six tables the code uses.
**Effect:** Backend cannot be rebuilt or run locally.
**Status:** Open
