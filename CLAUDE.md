# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Party decor rental website for "Party Theme" (Havelock Town, Colombo, Sri Lanka; prices in LKR), served at `partytheme.lk`. Static HTML pages with Vue 2, plus a small PHP + MySQL backend in `server/`. There is no build step: files are served directly by Apache (cPanel in production, MAMP or XAMPP locally).

## Running Locally

1. Create a MySQL database and load `database/schema.sql` (written from the code; not yet compared with the live database).
2. Copy `server/config.local.example.php` to `server/config.local.php` and fill in the database, Cloudinary and Resend values. This file is ignored by git. Any value can also come from an environment variable of the same name.
3. Serve the folder with Apache, or `php -S localhost:8000` for a quick check (the `.htaccess` rules then do not apply).

No password, key or secret may be written into tracked files: the GitHub repository is public.

## Tests

- Backend: `php tests/php/run.php` (plain PHP, no extra tools).
- Frontend: `node --test tests/js/*.test.js` (Node's built-in runner). This also compiles every page's Vue markup.

After changing a file in `_js/` or `_css/`, run `node tools/version-assets.js`: pages address these files with a `?v=` fingerprint so browsers do not mix old scripts with new pages.

After adding, removing or changing a public page, run `node tools/build-sitemap.js` to rewrite `sitemap.xml`.

Public pages must not hold raw `{{ }}` text (search engines read the HTML before Vue runs): use `v-text`, with real text in the HTML where there is any. A test checks this.

Add tests for every change. Adding a package manager or build step needs the owner's approval.

## Architecture

### Pages

| Page | Script | Notes |
|------|--------|-------|
| `index.html` | `_js/pages/index.js` | Hero, featured products (first 6), FAQ; `_js/seasonal/seasonal.js` adds December snow |
| `shop.html` | `_js/pages/script.js` | Category tabs, product grid, search (`?q=` from the navbar search) |
| `product.html` | `_js/pages/product.js` | One product (`?asset_id=`), event date, WhatsApp booking, share, related items |
| `packages.html` | `_js/pages/package.js` | Fixed package list with WhatsApp enquiry |
| `balloon-arches.html`, `backdrops.html`, `light-up-numbers.html`, `birthday-decorations.html`, `baby-shower-decorations.html`, `gender-reveal-decorations.html`, `bride-to-be-decorations.html`, `engagement-decorations.html`, `wedding-decorations.html`, `kids-party-themes.html` | footer only | Static service pages for search |
| `quotation.html` | `_js/pages/quotation.js` | Seller only: build, save, find, send and clone quotations |
| `seller-login.html` | `_js/pages/seller-login.js` | Seller login |
| `cloudinary-structure.html` | `_js/pages/cloudinary-structure.js` | Seller only: raw Cloudinary folder listing |

Every page also loads `_js/integrations/api.js`, `_js/pages/footer.js` and `_js/pages/auth-guard.js` (session check, seller-only pages, logout). All scripts use `defer`, so they run in order after the page is parsed. Each page mounts one Vue instance.

### Frontend integrations

- `_js/integrations/api.js`: calls `server/*.php` with the seller token; 15 second timeout; only a 401 or 403 ends a session.
- `_js/integrations/tracking.js`: public pages only. Analytics events (WhatsApp, phone, share, product view, search, category, event date) and Microsoft Clarity once `CLARITY_PROJECT_ID` is set. `localhost` visits are not counted.
- `_js/integrations/cloudinary.js`: catalogue through `server/cloudinary_proxy.php`. Browsing falls back to sample data in `_js/data/static-data.js` when the server is unreachable; search and single products never do. The `My Brand` folder is hidden from customers.

### Backend (`server/`)

| File | Actions | Login |
|------|---------|-------|
| `auth.php` | `login` (POST), `logout` (POST), `session` (GET) | login rate limited |
| `quotations.php` | `create`, `set_email` (POST); `get`, `search`, `emails` (GET) | seller |
| `send_quotation.php` | POST `quotation_id` | seller |
| `company.php` | public company details (allow-listed fields) | public |
| `cloudinary_proxy.php` | `folders`, `products`, `product`, `search` (cached 5 min); `raw_assets` | public / seller |
| `sitemap_products.php` | XML sitemap of product pages | public |
| `product_page.php` | serves `product.html?asset_id=` with the product's title, description and canonical (see `.htaccess`) | public |
| `tools/anonymise_customer.php` | removes a customer's name and email (command line only) | n/a |

Shared code is in `server/config.php` (settings, JSON helpers, CORS allow-list) and `server/lib/` (auth, rate limit, Cloudinary, quotation helpers). Session tokens are stored as SHA-256 hashes. The server works out all quotation amounts itself.

### CSS

- `_css/` holds all styles. `test.css` is loaded on every page and holds global rules (accessibility, `v-cloak`).

### Server rules

`.htaccess` blocks internal folders (`docs/`, `development-instructions/`, `database/`, `tests/`, `supabase/`, `.git`), passes the Authorization header to PHP, sets security headers (CSP in report-only mode) and the 404 page.

`supabase/` holds the old Supabase functions, kept for reference only.

## development-instructions Folder

`development-instructions/` holds five subfolders. Read each folder's `README.md` for its file format and lifecycle before adding to it. Standing rules are in `development-instructions/rules/project-rules.md`.

| Folder | Purpose |
|--------|---------|
| `development/` | Pending development tasks. Delete finished entries; delete empty files. |
| `bugs/` | Known bugs with an active count. Delete fixed entries; delete empty files. |
| `rules/` | Standing architecture and process rules. Delete only when superseded. |
| `reviews/` | Review checklists. Never deleted. |
| `reports/` | Dated work and test reports. Kept as history. |
