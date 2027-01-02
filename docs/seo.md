# SEO Implementation Notes

The owner's SEO master plan (2027-01-02) is `seo-master-plan.md`. Open work from it is in `development-instructions/` (`bugs/`, `development/seo-development.md`, `development/suhad-steps-development.md`).

## Page Titles & Meta Descriptions

Each page has a unique title and meta description optimized for party decor / balloon rental search terms:

| Page | Title Focus | Keywords |
|------|-------------|----------|
| index.html | Balloon Decor & Party Rentals, Colombo | balloon arch rental, balloon decor Colombo, party rentals Sri Lanka |
| shop.html | Shop Party Decor Rentals | balloon arch rental, backdrop rental Sri Lanka, light up numbers, props |
| packages.html | Event Decor Packages | balloon arch packages, birthday/wedding/baby shower decor |
| balloon-arches.html | Balloon Decoration & Balloon Arches in Colombo | balloon decoration, balloon arch and garland |
| backdrops.html | Backdrops for Rent in Colombo | backdrop rental |
| light-up-numbers.html | Light-Up Number Rental in Colombo | light-up number rental |
| birthday-, baby-shower-, gender-reveal-, bride-to-be-decorations.html | [Occasion] Decorations in Colombo / Sri Lanka | see `seo-keywords.md` |
| quotation.html | noindex — seller tool | — |
| product.html | Per product, set on the server and again by Vue | product name + description |
| cloudinary-structure.html | noindex — internal tool | — |

## Open Graph & Twitter Cards

All indexable pages include:
- `og:type`, `og:url`, `og:title`, `og:description`, `og:image`, `og:site_name`
- `twitter:card` (summary_large_image), `twitter:title`, `twitter:description`, `twitter:image`

The `og:image` defaults to `https://partytheme.lk/images/logo_result.webp`. On `product.html`, Vue updates `og:image` dynamically to the actual product image once loaded.

## Schema.org Structured Data (index.html)

Two JSON-LD blocks are embedded:

1. **LocalBusiness** — company name, address (Havelock Town, Colombo), service area (Colombo), offer catalog (balloon arch, garland, backdrop, centerpiece, event packages).
2. **FAQPage** — three Q&A pairs covering service area, event types and booking process.

## Canonical URLs

Each indexable page has `<link rel="canonical" href="https://partytheme.lk/[page].html">`.

## Heading Hierarchy

- index.html: H1 is the line above the slogan ("Party Decorations & Rentals in Colombo"), then H2 and H3 headings
- Other pages follow Bootstrap card `h5` patterns; H1 is the page-level title where present.

## Image Optimization

- All product images use dynamic `:alt` bindings with product name + "— party decor rental"
- Static images use descriptive alt text
- Below-fold images use `loading="lazy"`
- Cloudinary delivery URLs are already optimized (CDN, format negotiation)

## Internal Linking

- The footer on every page links to Home, About, Shop, Packages and all seven service pages.
- Each service page links to the other six, packages and the shop, in its text and in its "More from Party Theme" list. Link wording varies between pages.
- The home page, shop, packages and product pages have a "Decorations by occasion" row linking to the service pages.
- Each service page has a WhatsApp price button under its photo and again at the end.

## Sitemap & robots.txt

- `sitemap.xml` is written by `node tools/build-sitemap.js`: every page without a noindex tag, with the date of its last commit. Run it after adding or changing a public page; a test fails if it is out of date. Product pages are in `server/sitemap_products.php`.
- `robots.txt` allows all crawlers, disallows `/docs/`, `/development-instructions/` and `/tests/`, and lists both sitemaps. Seller pages are kept out with noindex instead.

## What search engines see before scripts run

- Public pages hold no raw `{{ }}` text: values use `v-text` with real text in the HTML where there is any. The footer shows the business details from `COMPANY_FALLBACK` in the HTML and is not hidden while Vue starts. The home page questions are written out in the HTML and match its FAQPage data (a test checks this).
- `product.html?asset_id=...` is served through `server/product_page.php` (rule in `.htaccess`), which puts the product's title, description, canonical and share image in the page from the Cloudinary catalogue (cached 5 minutes). A product that does not exist gets HTTP 404 and noindex. If the catalogue cannot be reached, the page is sent with its own canonical and Vue fills in the rest. This needs Apache; `php -S` serves the plain page.

## Dynamic SEO (product.html)

`_js/pages/product.js` calls `updatePageMeta()` after fetching product data, updating:
- `document.title`
- `meta[name="description"]`
- `meta[property="og:title"]`
- `meta[property="og:description"]`
- `meta[property="og:image"]`

## Future SEO Tasks

- Add real contact email and phone number to footer and LocalBusiness schema
- Implement BreadcrumbList schema on shop and product pages
- Add Review/AggregateRating schema once real reviews are collected
- Consider adding a dedicated `/blog` or `/services` page with location-specific content
- Monitor Core Web Vitals via Google Search Console after deployment

## Service pages

`balloon-arches.html`, `backdrops.html` and `light-up-numbers.html` are static HTML, each with Service and BreadcrumbList JSON-LD. They are linked from every footer. They have no prices yet.

## Keyword pages (2027-01-02)

`birthday-decorations.html`, `baby-shower-decorations.html`, `gender-reveal-decorations.html` and `bride-to-be-decorations.html` follow the service page layout. Searches and the plan are in `seo-keywords.md`.

## Rental and occasion pages (2027-01-02)

The business both decorates events and rents out decor items, so occasion pages target both. `engagement-decorations.html`, `wedding-decorations.html` and `kids-party-themes.html` were added, and the birthday, baby shower, gender reveal and bride to be pages gained an "Items you can rent" list. Items named on these pages must exist in the catalogue.

## Rich data (2027-01-02)

- Product pages add BreadcrumbList data from `_js/pages/product.js`, and Product data only when the product has a price in Cloudinary. Google reports Product data without a price, review or rating as a critical error (Search Console mail, 2027-01-02), and there are no real reviews yet.
- Keyword pages carry visible questions with matching FAQPage data. Google shows FAQ results for few sites, so the visible answers matter more than the markup.
- `images/share.jpg` (1200x630) is the sharing preview for public pages.
- Font stylesheets load without blocking the page.
- Review stars are left out on purpose: the home page testimonials are placeholders.

## Missing products and home links (2027-01-02)

An ID the catalogue does not have gets HTTP 404 and noindex (Cloudinary answers 400 "Illegal ids" for it). Links to the home page use `./`, matching its canonical `https://partytheme.lk/`.
