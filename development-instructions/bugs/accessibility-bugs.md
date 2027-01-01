# Accessibility Bugs
Created: 2026-12-31
Last updated: 2026-12-31
**Active bugs: 9**

---

## 1. Clickable divs unusable by keyboard
**Found:** 2026-12-31
**Where:** `shop.html`, `index.html`, `product.html`, `quotation.html`, `cloudinary-structure.html`
**What:** Tabs, arrows, slides and result rows have no focus or key handling.
**Effect:** Keyboard users cannot use them.
**Status:** Open

## 2. Icon-only buttons have no name
**Found:** 2026-12-31
**Where:** `index.html`, `shop.html`
**What:** Eye and arrow buttons lack labels.
**Effect:** Screen readers announce nothing useful.
**Status:** Open

## 3. Form fields without labels
**Found:** 2026-12-31
**Where:** `quotation.html`, `product.html`
**What:** Placeholders only or unlinked labels.
**Effect:** Fields announced without names.
**Status:** Open

## 4. Focus indicator removed or faint
**Found:** 2026-12-31
**Where:** `_css/test.css`, `_css/header.css`, `_css/index.css`
**What:** Menu button and product search.
**Effect:** Keyboard position is invisible.
**Status:** Open

## 5. Low text contrast
**Found:** 2026-12-31
**Where:** teal, pink and grey text across `_css/`
**What:** For example white on teal 1.93:1, white on WhatsApp green 1.98:1; 4.5:1 is needed.
**Effect:** Text and buttons are hard to read.
**Status:** Open

## 6. Motion cannot be paused
**Found:** 2026-12-31
**Where:** `_css/index.css`, `_css/snowflakes.css`
**What:** No pause or reduced-motion support.
**Effect:** Discomfort; moving items are hard to click.
**Status:** Open

## 7. Status messages not announced
**Found:** 2026-12-31
**Where:** login, quotation, shop, product
**What:** No `aria-live`; loading screen has no text.
**Effect:** Screen reader users get no feedback.
**Status:** Open

## 8. No main landmark, skip link or page heading
**Found:** 2026-12-31
**Where:** all pages; no H1 on shop, packages, product
**What:** Structure is missing.
**Effect:** Hard to navigate; weaker SEO.
**Status:** Open

## 9. Invalid HTML and duplicate IDs
**Found:** 2026-12-31
**Where:** `product.html`, `index.html`, `shop.html`, `packages.html`
**What:** Buttons inside links; IDs repeated in loops.
**Effect:** Double tab stops and unreliable behaviour.
**Status:** Open
