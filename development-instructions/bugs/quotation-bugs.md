# Quotation and Login Bugs
Created: 2026-12-31
Last updated: 2026-12-31
**Active bugs: 27**

---

## 1. Catalogue items get unit price 0
**Found:** 2026-12-31
**Where:** `_js/pages/quotation.js` `pickItem`
**What:** Reads `item.amount`; the product object holds `item.metadata.amount`.
**Effect:** Price is never filled in; a quotation can be saved or sent at 0.00.
**Status:** Open

## 2. Server trusts totals from the browser
**Found:** 2026-12-31
**Where:** `server/quotations.php` (`create`)
**What:** Totals are not recalculated; negative values and bad email addresses are accepted.
**Effect:** Stored and emailed totals can disagree with the items.
**Status:** Open

## 3. Quantity 0 saved as 1
**Found:** 2026-12-31
**Where:** `_js/pages/quotation.js`
**What:** Subtotal is calculated with 0, but the saved quantity becomes 1.
**Effect:** Quotation shows quantity 1 with subtotal 0.
**Status:** Open

## 4. Email totals unformatted
**Found:** 2026-12-31
**Where:** `server/send_quotation.php`
**What:** `subtotal` and `grand_total` are printed without `fmt()`.
**Effect:** Totals look different from line values.
**Status:** Open

## 5. Quotation email not configured
**Found:** 2026-12-31
**Where:** `server/config.php`, `server/send_quotation.php`
**What:** Resend API key is empty.
**Effect:** Every send fails, unless the deployed copy differs.
**Status:** Open

## 6. Failed session check logs the seller out
**Found:** 2026-12-31
**Where:** `_js/integrations/api.js` `getSellerSession`
**What:** Network errors and 500s clear the session, not only 401.
**Effect:** Seller is logged out and can lose unsaved work.
**Status:** Open

## 7. Search has no debounce or stale-response guard
**Found:** 2026-12-31
**Where:** `_js/pages/quotation.js`
**What:** One request per keystroke; older replies can overwrite newer ones.
**Effect:** Wrong or reopened result list.
**Status:** Open

## 8. Errors hidden or confusing
**Found:** 2026-12-31
**Where:** `_js/pages/quotation.js`, `_js/pages/seller-login.js`
**What:** A failed quotation load is silent; "account is inactive" is replaced by a generic message.
**Effect:** Seller cannot tell what went wrong.
**Status:** Open

## 9. Internal error text returned to the browser
**Found:** 2026-12-31
**Where:** `server/quotations.php`, `server/send_quotation.php`, `server/config.php`
**What:** Database and email service errors are passed through or uncaught; no request timeout.
**Effect:** Possible leak of internals and unhelpful errors.
**Status:** Open

## 10. "Sent successfully" can show on the wrong quotation
**Found:** 2026-12-31
**Where:** `_js/pages/quotation.js` `sendQuotation`
**What:** Writes to whichever quotation is viewed after the send returns. Reproduced with a fake backend.
**Effect:** Seller may think another quotation was sent and skip it.
**Status:** Open

## 11. A sent email can look failed
**Found:** 2026-12-31
**Where:** `server/send_quotation.php`, `_js/pages/quotation.js`
**What:** A database or history reload error after sending shows an error.
**Effect:** Seller may send the same email twice.
**Status:** Open

## 12. Cannot send straight after saving
**Found:** 2026-12-31
**Where:** `quotation.html` success banner
**What:** Only the reference is shown, no View or Send.
**Effect:** Seller must search for it again.
**Status:** Open

## 13. Cannot add a missing customer email
**Found:** 2026-12-31
**Where:** `quotation.html` view mode
**What:** Warning says to add one, but the view is read-only.
**Effect:** Only route is Clone, which makes a second reference.
**Status:** Open

## 14. Clone overwrites the unsaved draft
**Found:** 2026-12-31
**Where:** `_js/pages/quotation.js` `cloneQuotation`
**What:** No confirmation. Reproduced.
**Effect:** Work in progress is lost.
**Status:** Open

## 15. Edits made during saving are discarded
**Found:** 2026-12-31
**Where:** `_js/pages/quotation.js` `saveQuotation`
**What:** Form stays editable, then is cleared after the reply.
**Effect:** Items typed during a slow save are lost.
**Status:** Open

## 16. Retry can create a duplicate quotation
**Found:** 2026-12-31
**Where:** `server/quotations.php` `create`
**What:** No idempotency key.
**Effect:** Two quotations for one job after a lost reply.
**Status:** Open

## 17. Date search does not match shown format
**Found:** 2026-12-31
**Where:** `server/quotations.php` `search`
**What:** Page shows "Dec 31, 2026"; only `2026-12-31` matches.
**Effect:** Date search returns nothing.
**Status:** Open

## 18. Product list feedback and closing
**Found:** 2026-12-31
**Where:** `quotation.html`, `_js/pages/quotation.js`
**What:** No "no results" or spinner; outside click does not close; picking an added item does nothing.
**Effect:** Search looks broken.
**Status:** Open

## 19. Blank manual items can be saved
**Found:** 2026-12-31
**Where:** `_js/pages/quotation.js` `addManualItem`
**What:** Empty name becomes "Unnamed Item" at price 0.
**Effect:** Blank lines can be emailed.
**Status:** Open

## 20. Failed product search offers sample products
**Found:** 2026-12-31
**Where:** `_js/integrations/cloudinary.js` `searchProducts`
**What:** Errors silently return sample data. Likely for two-word searches (unconfirmed).
**Effect:** Demo items can be quoted as real.
**Status:** Open

## 21. Amounts not rounded to cents
**Found:** 2026-12-31
**Where:** `_js/pages/quotation.js`, `server/quotations.php`
**What:** Raw floating point values are sent.
**Effect:** Lines may not add up to the total.
**Status:** Open

## 22. No currency on quotations or emails
**Found:** 2026-12-31
**Where:** `quotation.html`, `server/send_quotation.php`
**What:** Amounts are bare numbers.
**Effect:** Customer cannot tell the currency.
**Status:** Open

## 23. Email has no working reply route
**Found:** 2026-12-31
**Where:** `server/send_quotation.php`
**What:** Says "Reply to this email" but sets no reply-to; sender domain differs from the site. Mailbox not checked.
**Effect:** Replies may be lost.
**Status:** Open

## 24. Email network failure gives no reason
**Found:** 2026-12-31
**Where:** `server/send_quotation.php`
**What:** `curl_error` is not read.
**Effect:** "Email delivery failed:" with nothing after it.
**Status:** Open

## 25. Quotation dates may be off (unconfirmed)
**Found:** 2026-12-31
**Where:** `server/quotations.php`, `quotation.js` `formatDate`
**What:** Database time is returned with no time zone.
**Effect:** Created and sent dates can be wrong by a day.
**Status:** Open

## 26. Possible repeated reference number (unconfirmed)
**Found:** 2026-12-31
**Where:** `server/quotations.php`
**What:** A NULL counter would give `QT-00000000` every time.
**Effect:** Duplicate references.
**Status:** Open

## 27. Request value types not checked
**Found:** 2026-12-31
**Where:** `server/quotations.php`, `cloudinary_proxy.php`
**What:** Arrays and strings in wrong places are stored or cause 500.
**Effect:** Junk rows or non-JSON errors from crafted requests.
**Status:** Open
