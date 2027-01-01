# Privacy and Legal Bugs
Created: 2026-12-31
Last updated: 2027-01-01
**Active bugs: 4**

---

## 1. Analytics runs without notice or consent
**Found:** 2026-12-31
**Where:** all pages with gtag, including seller pages
**What:** No policy or consent. Legal requirement depends on visitor location (judgement).
**Effect:** Undisclosed tracking.
**Status:** Open

## 3. No retention or deletion of customer data
**Found:** 2026-12-31
**Where:** `server/`
**What:** No delete or anonymise action.
**Effect:** Deletion requests need manual database work.
**Status:** Open

## 4. Environmental claims unsupported (judgement)
**Found:** 2026-12-31
**Where:** `index.html`, `_js/pages/index.js`, `api.js`
**What:** "100% biodegradable" with no evidence in the repository.
**Effect:** Risk if it cannot be shown.
**Status:** Open

## 5. Photo rights and permission unrecorded
**Found:** 2026-12-31
**Where:** `images/`
**What:** No licence records. `image-decor.jpg` shows a name and age 15; some photos may be third-party (impression).
**Effect:** Possible copyright or privacy complaint.
**Status:** Open
