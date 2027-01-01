# Content and Data Bugs
Created: 2027-01-02
Last updated: 2027-01-02
**Active bugs: 4**

---

## 1. "Zebra" is spelled "Zeebra"
**Found:** 2027-01-02
**Where:** Cloudinary product metadata
**What:** Name and description use "Zeebra". Searching "zebra" finds nothing.
**Effect:** The product cannot be found and looks careless.
**Status:** Open

## 2. Many descriptions only repeat the name
**Found:** 2027-01-02
**Where:** Cloudinary product metadata
**What:** For example "Tiger Animal", "Lion Animal". No size or details.
**Effect:** Visitors cannot judge the item; weak for search engines.
**Status:** Open

## 3. Local database still holds the old company details
**Found:** 2027-01-02
**Where:** local `company` table, footer
**What:** The footer shows "Westchester County", "NY" after the Colombo address, "Chasing Dreams Events" in the copyright, and "Havlock" for Havelock. `database/update-company-2027-01-01.sql` fixes it but also removes the street address; owner to confirm whether to keep the address.
**Effect:** Wrong details wherever this database is used.
**Status:** Open

## 4. Most products have no price
**Found:** 2027-01-02
**Where:** Cloudinary `amount` metadata
**What:** 152 of 219 products have none (all Animals, Props, Cake Stands). The page now says "Price on request".
**Effect:** Visitors must ask for the price.
**Status:** Open
