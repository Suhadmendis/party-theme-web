# Bugs

**Purpose:** Tracks known bugs in this project (issues in the website and its backend).

---

## File lifecycle

Each file in this folder covers one area or topic. At the top of every file, directly under the metadata, there must be an `**Active bugs: N**` line.

> **No zero counts.** When a bug is fixed, delete that entry from the file. When all bugs in a file are fixed, delete the entire file. A file with `Active bugs: 0` must not exist.

When a review run (see `../reviews/`) surfaces a bug, create or update a file here.

---

## File format

```markdown
# [Area] Bugs
Created: YYYY-MM-DD
Last updated: YYYY-MM-DD
**Active bugs: N**

---

## 1. Bug title
**Found:** YYYY-MM-DD
**Where:** `path/to/file.php`
**What:** Description of the bug.
**Effect:** User-visible or system impact.
**Status:** Open / In progress
```

---

## Naming

Use `kebab-case.md` matching the area, e.g. `chart-bugs.md`, `login-bugs.md`. One file per distinct area; merge related bugs into one file rather than creating many small ones.
