# Suhad Steps Development
Created: 2027-01-01
Last updated: 2027-01-01
**Active items: 1**

> Steps only Suhad can do (server access, accounts, live checks). Claude cannot do these alone.

---

## 1. Create server/config.local.php on the live server before the next deploy
**Added:** 2027-01-01
**What:** The database, Cloudinary and Resend settings are no longer in `server/config.php` (the repository is public). Copy `server/config.local.example.php` to `server/config.local.php` on the server and fill in the real values (ideally the new database password and new Cloudinary secret, see security bugs 1 and 2). Without this file the live site cannot reach the database or Cloudinary after deploying.
**Why:** Keeps passwords and keys out of GitHub.
**Who:** Suhad (server access)
**Status:** Pending
