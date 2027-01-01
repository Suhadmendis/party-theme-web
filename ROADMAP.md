# Party Theme: Project Map and Plan

Written 2026-12-31 from reading the code. Nothing was run or tested against a live server.

## Map

```
Browser (static HTML, Vue 2, Axios, Bootstrap)
  index / shop / product / packages
      _js/integrations/cloudinary.js ──> server/cloudinary_proxy.php ──> Cloudinary
                        └─ on failure: _js/data/static-data.js
  seller-login / quotation / cloudinary-structure
      _js/integrations/api.js ──> server/auth.php, quotations.php,
                                  company.php, send_quotation.php ──> MySQL, Resend
```

| Area | Files |
|------|-------|
| Pages | `*.html` |
| Page logic | `_js/pages/` |
| API clients | `_js/integrations/` |
| Backend | `server/` (PHP, MySQL) |
| Old backend | `supabase/functions/` (PHP files say they replace these) |
| Docs | `docs/`, `CLAUDE.md`, `README.md` |

## Plan

### 1. Security (urgent)

The GitHub repository is **public** and contains live credentials.

- [ ] Change the MySQL password (in `server/config.php` and `docs/backend-docs.md`)
- [ ] Regenerate the Cloudinary API secret (in `docs/backend-docs.md`, likely also `server/config.php`)
- [ ] Move secrets to an untracked config file, add it to `.gitignore`
- [ ] Remove secrets from docs
- [ ] Make the repository private, or purge git history (changing the secrets is still required)
- [ ] Keep `docs/` and this file off the public web server (`robots.txt` does not block access)

### 2. Decide hosting

`.netlify/state.json` links a Netlify site, but Netlify does not run PHP.

- [ ] Choose: PHP host (cPanel) for the whole site, or Netlify with a different backend
- [ ] If Netlify has been deployed from this folder, check that `/server/config.php` is not downloadable

### 3. Make the backend reproducible

- [ ] Add a MySQL schema file (`company`, `sellers`, `seller_tokens`, `quotations`, `quotation_items`, `quotation_emails`); none found in the repository
- [ ] Set the Resend API key (empty now, so quotation email fails)
- [ ] Test login, save, search, clone and send end to end

### 4. Fix code issues

- [ ] `quotations.php`: calculate subtotals and totals on the server, not from the browser
- [ ] `send_quotation.php`: escape customer name and email in the email HTML
- [ ] `auth-guard.js`: seller name goes into `innerHTML` unescaped
- [ ] `cloudinary_proxy.php`: validate the search query; restrict `raw_assets` to sellers
- [ ] `auth.php`: limit repeated login attempts
- [ ] Product lists stop at 50 per folder (no paging)

### 5. Clean up

- [ ] Check `COMPANY_FALLBACK` in `api.js`: Colombo address and phone mixed with a New York business
- [ ] Remove `supabase/` if it is no longer used
- [ ] Update `CLAUDE.md` (still describes the old `.php` pages) and `docs/seller-docs.md` (still describes Supabase)

## Open questions

- Which new features does the client want?
- Which host is production?
