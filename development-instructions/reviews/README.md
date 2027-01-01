# Reviews

**Purpose:** Persistent review-criteria checklists. Each file defines what to check when reviewing a particular area of the project.

---

## File lifecycle

> **Files in this folder are never deleted.** Review criteria are standing records; they accumulate over time as the project evolves.

When a review run against a checklist here finds something actionable:
- A bug → create or update a file in `../bugs/`
- Required development work → create or update a file in `../development/`

---

## File format

```markdown
# [Area] Review Criteria
Created: YYYY-MM-DD
Last reviewed: YYYY-MM-DD

> When a review against these criteria finds a bug or development task, record it in
> `../bugs/` or `../development/`.

## Checklist

- [ ] Criterion one
- [ ] Criterion two
```

Update `Last reviewed` each time a review pass is done against the file.

---

## Naming

Use `kebab-case.md` matching the area, e.g. `chart-review.md`, `login-review.md`.
