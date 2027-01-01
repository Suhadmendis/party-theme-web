# Backend Documentation

Updated 2027-01-01 to match the code. The backend is PHP 7.4+ with MySQL, in `server/`. Every endpoint returns JSON (`{"error": "..."}` with an HTTP error status on failure).

## Settings

`server/config.php` reads each setting from an environment variable, then from `server/config.local.php` (ignored by git; copy `server/config.local.example.php`). No real values are kept in the repository.

| Setting | Use |
|---------|-----|
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASS` | MySQL connection |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Cloudinary Admin API |
| `RESEND_API_KEY`, `FROM_EMAIL`, `FROM_NAME`, `REPLY_TO_EMAIL` | Quotation emails through Resend |
| `CURRENCY_CODE` | Currency shown on quotations and emails (default `USD`) |
| `ALLOWED_ORIGINS` | Other sites allowed to call the API from a browser |

## Database

Six tables: `company`, `sellers`, `seller_tokens`, `quotations`, `quotation_items`, `quotation_emails`. See `database/schema.sql` (written from the code; compare with the live database before relying on it there).

- `seller_tokens.token` holds the SHA-256 hash of the login token. Expired tokens are deleted at each login.
- `company.latest_quotation_number` is the quotation counter. It is never sent to the browser.

## Endpoints

### `auth.php`
- `POST ?action=login` body `{email, password}`: returns `{token, expires_at, user}`. Five failed attempts per email or network address lock login for 15 minutes (429). Inactive sellers get 403.
- `POST ?action=logout`: deletes the token.
- `GET ?action=session`: `{user}` or `{user: null}`. Only active sellers count.

### `quotations.php` (seller login required)
- `POST ?action=create` body `{request_id, customer_name, customer_email, cloned_from, items: [{asset_id, item_name, original_item_name, quantity, unit_price}]}`. The server checks every value and works out line subtotals and totals (rounded to cents). A repeated `request_id` returns the first result instead of a second quotation.
- `GET ?action=get&id=`: quotation, items, email history and currency.
- `POST ?action=set_email` body `{id, customer_email}`: adds or changes the customer email.
- `GET ?action=search&q=`: own quotations by reference, name, email or date (for example `Dec 31, 2026` or `2026-12-31`).
- `GET ?action=emails&quotation_id=`: email history.

### `send_quotation.php` (seller login required)
- `POST` body `{quotation_id}`: emails the quotation through Resend with a reply-to address. The send is recorded in `quotation_emails`; a problem saving that history does not turn a sent email into an error.

### `company.php`
- `GET`: public company fields only (name, description, address, phone, email, website, logo and similar).

### `cloudinary_proxy.php`
- `?action=folders`, `?action=products&folder=`, `?action=product&asset_id=`, `?action=search&query=&limit=` (up to 100): public, cached for 5 minutes. Folder listings follow Cloudinary's `next_cursor` (up to 1,000 items). Search text is escaped before it goes into the Cloudinary expression.
- `?action=raw_assets&folder=`: seller login required.

### `sitemap_products.php`
- XML sitemap of every public product page, cached for an hour. Listed in `robots.txt`.

## Cloudinary

Products are Cloudinary images grouped in asset folders (one folder per category). Structured metadata fields: `name`, `description`, `amount` (price), `availability`. The `My Brand` folder holds logos and is never shown as products. The browser adds resize options (`f_auto,q_auto,w_…`) to image addresses.

## Tools

`php server/tools/anonymise_customer.php customer@example.com [--apply]` removes a customer's name and email from quotations and the email history, for a deletion request. It only shows what would change unless `--apply` is given.
