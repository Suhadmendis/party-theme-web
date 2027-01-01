# Suhad Questions Development
Created: 2027-01-01
Last updated: 2027-01-01
**Active items: 12**

> Decisions only Suhad can make, in order. Each has a suggested answer. When answered, the answer becomes the solution and the bug moves to "Claude can do alone".

---

## 1. Are prices in US dollars or Sri Lankan rupees? (content bug 1)
**Added:** 2027-01-01
**What:** Products and packages show LKR on a New York site. Quotations now show `CURRENCY_CODE` (default USD).
**Suggested answer:** US dollars everywhere; you update the Cloudinary `amount` values and package prices.
**Status:** Pending

## 2. Which WhatsApp number should Book Now and enquiries use? (content bug 2)
**Added:** 2027-01-01
**What:** All WhatsApp links use a +94 number.
**Suggested answer:** The business's US number; Claude changes it in one place per page script.
**Status:** Pending

## 3. Which brand name should the site use? (content bug 8)
**Added:** 2027-01-01
**What:** "Party Theme" and "Chasing Dreams Events" both appear.
**Suggested answer:** "Chasing Dreams Events" everywhere, keeping the partytheme.lk address.
**Status:** Pending

## 4. What packages do you really offer? (content bug 4)
**Added:** 2027-01-01
**What:** Packages mention tents, catering, DJ and AV, and all show the same design and size.
**Suggested answer:** Send the real package list (name, what is included, size, price); Claude updates the page.
**Status:** Pending

## 5. Real reviews or hide the reviews section? (website bug 14)
**Added:** 2027-01-01
**What:** Reviews are signed "Client One" to "Client Five".
**Suggested answer:** Hide the section until you send real reviews with permission to use the names.
**Status:** Pending

## 6. Keep the "100% biodegradable" claim? (privacy bug 4)
**Added:** 2027-01-01
**What:** The site says the balloons are 100% biodegradable.
**Suggested answer:** Keep it only if the supplier states it; otherwise say "natural latex balloons".
**Status:** Pending

## 7. Privacy Policy and Terms pages (website bug 15)
**Added:** 2027-01-01
**What:** The footer links go nowhere.
**Suggested answer:** Claude drafts both pages from what the site collects, you approve the wording.
**Status:** Pending

## 8. Analytics notice or consent (privacy bug 1)
**Added:** 2027-01-01
**What:** Google Analytics runs on every page, including seller pages, with no notice.
**Suggested answer:** Remove analytics from seller pages and mention it in the Privacy Policy; no banner for now.
**Status:** Pending

## 9. Is Netlify still used? (deployment bug 1)
**Added:** 2027-01-01
**What:** A Netlify site is linked but cannot run the PHP backend.
**Suggested answer:** No. Remove the link (`.netlify/`) and deploy only to cPanel.
**Status:** Pending

## 10. Allow a prerender build step for search engines? (SEO bug 2)
**Added:** 2027-01-01
**What:** Product text only appears after JavaScript runs.
**Suggested answer:** Not now; the product sitemap and links already help.
**Status:** Pending

## 11. Business phone number and street address (SEO bug 6)
**Added:** 2027-01-01
**What:** Needed for the structured data and the footer.
**Suggested answer:** Send them, or say to leave them out.
**Status:** Pending

## 12. Photo rights (privacy bug 5)
**Added:** 2027-01-01
**What:** `images/image-decor.jpg` shows a child's name and age, and some photos may be from other sites.
**Suggested answer:** Replace `image-decor.jpg` with your own photo without names, and confirm the others are yours.
**Status:** Pending
