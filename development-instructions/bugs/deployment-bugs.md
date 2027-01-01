# Deployment and Configuration Bugs
Created: 2026-12-31
Last updated: 2027-01-01
**Active bugs: 1**

---

## 1. PHP backend cannot run on Netlify
**Found:** 2026-12-31
**Where:** `.netlify/state.json`, `server/`
**What:** A Netlify site is linked; Netlify does not run PHP. Whether anything was deployed is unconfirmed.
**Effect:** Login and quotations fail, and `config.php` could be downloaded as text.
**Status:** Open
