# Deployment and Configuration Bugs
Created: 2027-01-01
Last updated: 2027-01-01
**Active bugs: 2**

---

## 1. Live catalogue shows sample data
**Found:** 2027-01-01
**Where:** live server, `server/config.local.php`
**What:** The catalogue, search and product sitemap return 503. The settings file is most likely missing (not opened to confirm). The three Cloudinary values are enough; cPanel has no database and the owner chose to leave that for now.
**Effect:** Shop shows built-in sample data without prices; new products do not appear.
**Status:** Open (needs Suhad: the file holds a secret)

## 2. http:// is not redirected to https://
**Found:** 2027-01-01
**Where:** `.htaccess`
**What:** `http://partytheme.lk/` answers 200.
**Effect:** Visitors can browse without encryption.
**Status:** Open
