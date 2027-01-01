# Project Rules
Created: 2026-12-31
Last updated: 2026-12-31

> Standing guidelines. Add freely; delete only when superseded.

## Scope

- This repository is the party decor rental website for Chasing Dreams Events.

## Structure

- Pages are `*.html` at the root, page scripts are in `_js/pages/`, API clients in `_js/integrations/`, styles in `_css/`, backend endpoints in `server/`.
- Do not hand-edit `*.min.*` or `*.map` files.

## Data

- All values go through prepared statements. Table and column names come from PHP code, never from a request.
- Writes that touch more than one row run inside a transaction.
- Endpoints that read or change seller data call `require_seller()`.
- The browser never connects to a database. No new keys or passwords in the repository.
- Adding a package manager or build step needs the owner's approval.

## Git

- Do not commit or push unless asked.
- The GitHub repository is public (checked 2026-12-31). Never write secrets in these files.
