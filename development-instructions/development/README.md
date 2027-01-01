# Development

**Purpose:** Tracks pending development tasks for this project — features to build, improvements to make, technical debt to clear.

---

## File lifecycle

Each file in this folder covers one area or topic. At the top of every file, directly under the metadata, there must be an `**Active items: N**` line.

> **No zero counts.** When a task is done, delete that entry from the file. When all tasks in a file are done, delete the entire file. A file with `Active items: 0` must not exist.

When a review run (see `../reviews/`) identifies required development work, create or update a file here.

---

## File format

```markdown
# [Area] Development
Created: YYYY-MM-DD
Last updated: YYYY-MM-DD
**Active items: N**

---

## 1. Task title
**Added:** YYYY-MM-DD
**What:** Description of the work needed.
**Why:** Motivation or context.
**Status:** Pending / In progress
```

---

## Naming

Use `kebab-case.md` matching the area, e.g. `chart-development.md`, `login-development.md`. One file per distinct area; group related tasks into one file rather than creating many small ones.

---

## Batches

`batches-development.md` lists, in order, the batch files (`batch-NN-<topic>-development.md`) that group the items Claude can do alone, so an agent can pick up one batch at a time. A batch item only points to its full entry, which stays the record. When an item is done, delete it from its own file and from the batch file; delete a batch file when it is empty, and its line in `batches-development.md`.

Decisions are asked as questions in `suhad-questions-development.md`. When one is answered, write the answer as the solution in the items it unblocks, change their **Who** to Claude alone, and add them to a new batch.
