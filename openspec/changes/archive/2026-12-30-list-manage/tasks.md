## 1. Rules and server module

- [x] 1.1 `new-entries.ts`: find another entry equal to a name or plural, leaving the entry itself out; unit tests (case, accents, spaces, plural both ways, itself)
- [x] 1.2 `lists.ts`: read the four lists and one entry with its uses, in order; `readChoices` sorts by position, then id; tests with distinct counts and an empty list
- [x] 1.3 `lists.ts`: rename with its log entry (`schema.ts` actions); tests (cleaning, refused names, duplicates, unchanged, unknown)
- [x] 1.4 `lists.ts`: delete with or without a replacement, in one batch with its log entry; tests for the four lists, recipe with both tools, used in the meantime, wrong replacement, failed write
- [x] 1.5 `lists.ts`: move by one place; tests (ends, gaps, equal positions)

## 2. Pages

- [x] 2.1 `urls.ts`, `params.ts`, `site-menu.ts`: paths, list words, menu entry, parent page; update their tests and `tests/e2e/site-menu.spec.ts`
- [x] 2.2 `/gestione`: lists, uses, "Su" and "Giù", owner guard; page and action tests
- [x] 2.3 `/gestione/[list]/[id]`: rename form with errors and kept values, owner guard; page and action tests
- [x] 2.4 The same page: delete button and confirmation with the replacement, only entry in use; page and action tests

## 3. Effects and closing

- [x] 3.1 Tests of additions and edits saved after a rename, a merge and a deletion ("Open drafts with a deleted entry"), old name added again included
- [x] 3.2 e2e `tests/e2e/manage-lists.spec.ts` (guard, rename, merge, order in the wizard) and the browser flow `tests/e2e/browser/manage-lists.spec.ts`; run the first, check the second by lint and types
- [x] 3.3 Update `docs/content.md` (managing the lists) and `docs/manual-steps.md` (look of the pages)
- [x] 3.4 If `ingredient-delete` is already merged into the session, do the points of "Deleted ingredients" in `design.md`, with their tests; otherwise tick it, nothing to do here
- [x] 3.5 Run the local checks
