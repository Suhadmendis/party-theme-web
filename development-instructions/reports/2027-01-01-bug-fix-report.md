# Bug Fix Report, 2027-01-01
Branch: bug-fixes (made from dev at 6fde8f0), merged into dev after every batch. main was not touched.

## Result
113 of the 134 bugs from the 2026-12-31 search are fixed, plus 1 new calendar bug found in Chrome on 2027-01-01 (114 of 135). 21 remain open; all of them need Suhad (see below).

| File | Was | Open now |
|------|-----|----------|
| `security-bugs.md` | 16 | 4 |
| `quotation-bugs.md` | 27 | 2 |
| `website-bugs.md` | 25 | 4 |
| `performance-bugs.md` | 13 | 1 |
| `ui-responsive-bugs.md` | 14 | 0 (deleted) |
| `accessibility-bugs.md` | 9 | 0 (deleted) |
| `content-bugs.md` | 8 | 4 |
| `seo-bugs.md` | 8 | 2 |
| `deployment-bugs.md` | 7 | 1 |
| `privacy-bugs.md` | 5 | 3 |
| `documentation-bugs.md` | 2 | 0 (deleted) |

New bug, fixed: the product page booking calendar cut off the Saturday column at 320 to 390px wide (flatpickr's fixed-width day grid). The calendar now takes the available width and each day is a seventh of the row.

## Batches (all merged into dev)
1. `9fc02bd` backend security, catalogue proxy, quotation server logic (32)
2. `c616e76` quotation page (18)
3. `7838413` product and shop pages, loading, sitemap, server rules (36)
4. `3043c0e` accessibility, layout, packages, SEO tags, schema and tools (25)
5. this batch: documentation (2) and the new calendar bug (1)

## Still open (all need Suhad)
- Decisions, asked in `../development/suhad-questions-development.md`: content 1, 2, 4, 8; website 14, 15; privacy 1, 4, 5; deployment 1; SEO 2, 6.
- Server and accounts, in `../development/suhad-steps-development.md`: security 1, 2; quotation 5, 25.
- A computer with internet access: security 11, performance 5.
- A browser on the live site: website 6, 13; security 13.

## Before deploying dev
Create `server/config.local.php` on the server (step 1 in `suhad-steps-development.md`). Existing seller sessions end once, because tokens are now stored hashed; sellers log in again.

## How checked
- `php tests/php/run.php`: 15 backend tests pass.
- `node --test tests/js/*.test.js`: 34 frontend tests pass, including a Vue template compile check of every page.
- Endpoints were run with PHP's built-in server without a database, to check error replies and type checks. Nothing ran against the live database, Cloudinary or Resend, and layout was not checked in a browser from this session. MySQL syntax in `database/schema.sql` was not run.
- Colour changes for contrast: teal backgrounds and text, the WhatsApp green and white-on-pink buttons are darker. Suhad can revert them in `_css/test.css` and the page CSS files.
