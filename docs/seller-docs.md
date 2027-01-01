# Seller and Quotation Documentation

Updated 2027-01-01 to match the code. The seller tools run on the PHP + MySQL backend in `server/` (see `backend-docs.md`). The older Supabase setup is no longer used; its functions remain in `supabase/` for reference only.

## Logging in

- Sellers log in on `seller-login.html` with email and password. Accounts are created by the business directly in the `sellers` table (`password_hash` from PHP `password_hash()`, `status` = `active`).
- The browser keeps the session token in `localStorage` (`pt_session`). It is valid for 30 days or until logout.
- After login the seller goes to the page in `?redirect=` (only a page of this site, such as `quotation.html`) or the home page.
- `quotation.html` and `cloudinary-structure.html` are seller-only. `_js/pages/auth-guard.js` sends visitors without a session to the home page and hides seller links from the menu.
- A network problem or server error does not log the seller out; only a 401 or 403 from the server does.
- Logout always clears this device. If the server cannot be reached, the seller is told that the server session could not be ended.
- Setting a seller's `status` to anything other than `active` blocks them at once, including existing sessions.

## Building a quotation

1. Search products by name or description, or add an item by hand. Catalogue items take their price from the product's `amount` metadata.
2. Set quantity (above 0) and unit price (0 or more). Lines can be renamed; the original product name is kept.
3. Customer name and email are optional. The email must be valid if given.
4. Save. The form is locked while saving. The server gives the next reference (`QT-00000001`) from the company counter and works out all totals.
5. After saving, **View and send** opens the new quotation.

## Viewing, sending and cloning

- **Find Quotation** searches your own quotations by reference, customer name, email or date.
- Saved quotations cannot be edited, except to add a missing customer email.
- **Send Quotation** emails it through Resend with the business reply-to address. The delivery history lists every attempt.
- **Clone Quotation** copies the items and customer into a new draft. If a draft is in progress, the seller is asked first. The new quotation records which reference it was cloned from.

## Email setup

Set `RESEND_API_KEY`, `FROM_EMAIL`, `FROM_NAME` and `REPLY_TO_EMAIL` in `server/config.local.php` on the server. The `FROM_EMAIL` domain must be verified in Resend. Until the key is set, sending shows "Email sending is not set up yet".

## Removing a customer's details

For a deletion request, run `php server/tools/anonymise_customer.php customer@example.com --apply` on the server (see `backend-docs.md`).
