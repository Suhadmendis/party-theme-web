# SEO Batch 1 Report, 2027-01-02
Branch: seo (from dev at 5a9c037). Not merged into dev and not deployed.

## Result
The seven batch 1 items from the SEO master plan are done in code, except the phone-width look at the live site, which needs a deploy.

## Details
- Template text: no public page holds raw `{{ }}` text. The footer shows the business details in the HTML and is no longer hidden until Vue starts. The home page questions are written out and match the FAQPage data.
- Product pages: `server/product_page.php` serves `product.html?asset_id=` with the product's own title, description, canonical and share image (rule in `.htaccess`). A missing product gets 404 and noindex.
- Links: every service page links to the other six in its text and its list, with varied wording; shop, packages and product pages gained a "Decorations by occasion" row.
- Booking: each service page has a WhatsApp price button under its photo as well as at the end.
- Sitemap: `node tools/build-sitemap.js` writes `sitemap.xml` from the public pages and their last commit date; a test fails if it is out of date.
- Structured data: every LocalBusiness block shares the `@id` `https://partytheme.lk/#business`; a test checks name, phone and locality everywhere.
- Notes: `docs/seo.md` and `CLAUDE.md` brought up to date.
- Product data (added after the batch): a Search Console mail of 2027-01-02 reported 1 critical Product snippets issue, Product data with no offers, review or rating. `product.js` added Product data to every product page but a price only when the product has one. It now adds Product data only for products with a price; every product keeps its BreadcrumbList.
- Tests: 71 frontend and 22 backend pass.

## Not checked
- Pages were not opened in a browser: this cloud session cannot reach partytheme.lk or a local server from its browser. The Vue markup compiles in the tests.
- `server/product_page.php` was run from the command line without Cloudinary settings (page served with the product's canonical); not tried against the live catalogue.

## After deploy
- Open a product page and view its source: the title and canonical should name the product.
- Look at the home page, a service page, shop and packages at phone width.
- Resubmit `sitemap.xml` in Search Console.
- In Search Console, open the Product snippets report and press Validate fix.
