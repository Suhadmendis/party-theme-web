# Quotation and Login Bugs
Created: 2026-12-31
Last updated: 2027-01-01
**Active bugs: 2**

---

## 5. Quotation email not configured
**Found:** 2026-12-31
**Where:** `server/config.php`, `server/send_quotation.php`
**What:** Resend API key is empty.
**Effect:** Every send fails, unless the deployed copy differs.
**Status:** Open

## 25. Quotation dates may be off (unconfirmed)
**Found:** 2026-12-31
**Where:** `server/quotations.php`, `quotation.js` `formatDate`
**What:** Database time is returned with no time zone.
**Effect:** Created and sent dates can be wrong by a day.
**Status:** Open
