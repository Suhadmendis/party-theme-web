# UI and Responsiveness Bugs
Created: 2026-12-31
Last updated: 2027-01-01
**Active bugs: 7**

---

## 3. Package images ignore size rules
**Found:** 2026-12-31
**Where:** `_css/package.css`
**What:** `#package-image` outranks `.balloon-arch img`.
**Effect:** Very tall page at tablet width.
**Status:** Open

## 4. Large blank space above package titles
**Found:** 2026-12-31
**Where:** `packages.html`, `_css/package.css`
**What:** Line breaks and padding stack to about 150px.
**Effect:** First screen mostly empty.
**Status:** Open

## 5. Navbar links misaligned on Packages
**Found:** 2026-12-31
**Where:** `_css/package.css` `ul > li`
**What:** Global list margin affects the navbar.
**Effect:** Links sit higher than on other pages.
**Status:** Open

## 9. Login page always scrolls
**Found:** 2026-12-31
**Where:** `_css/seller-login.css`
**What:** `100vh` added under the navbar.
**Effect:** Card sits low.
**Status:** Open

## 11. Blank band under featured products
**Found:** 2026-12-31
**Where:** `_css/index.css` `.promotion-section`
**What:** Forced full screen height at 768px.
**Effect:** Large empty gap.
**Status:** Open

## 12. Parallax "Inquire Now" underlined
**Found:** 2026-12-31
**Where:** `_css/parallax.css`
**What:** No `text-decoration: none`.
**Effect:** Inconsistent button style.
**Status:** Open

## 13. Snow shifts the home page on load (unconfirmed)
**Found:** 2026-12-31
**Where:** `_js/seasonal/seasonal.js`
**What:** Flakes render before their stylesheet arrives.
**Effect:** Brief layout jump in December.
**Status:** Open
