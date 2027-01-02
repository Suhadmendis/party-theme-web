# SEO Bugs
Created: 2027-01-02
Last updated: 2027-01-02
**Active bugs: 2**

> From the SEO master plan (`docs/seo-master-plan.md`, section 1) checked against the code on 2027-01-02. The live site was not checked.

---

## 1. Template text in the page before scripts run
**Found:** 2027-01-02
**Where:** `index.html` (featured products heading `{{ offer_title }}`, product cards `{{ product.name || 'Party Decor Item' }}` and `{{ shortDescription(product) }}`, FAQ `{{ item.question }}`), the footer of every public page (`{{ company.description }}`, email, phone, address, company name), `shop.html`, `packages.html`, `product.html`
**What:** The HTML the server sends holds raw Vue `{{ }}` text. It is replaced only after the scripts and the company and catalogue requests finish. Pages need real text in the HTML, with the Vue values replacing it, and a fallback when data is missing.
**Effect:** Crawlers that read the page before scripts run, link previews, and visitors on a slow or failed load see template text or an empty footer. The plan lists this as the first thing to fix.
**Status:** Open

## 2. Every product has the same canonical and title before scripts run
**Found:** 2027-01-02
**Where:** `product.html`, `_js/pages/product.js`
**What:** The HTML has `canonical` `https://partytheme.lk/product.html`, title "Party Decor Rental | Party Theme" and an empty H1 template for every `?asset_id=`. `product.js` sets the real values in the browser.
**Effect:** Where Google indexes before rendering, product pages look like one duplicate page canonicalised to `product.html`.
**Status:** Open
