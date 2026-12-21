## 1. The seam

- [x] 1.1 `src/lib/server/add-content/save.ts`: types `SaveResult` and the `paths` type; input validation (ok result, no `pending`, files present, path = `<contentPath>/<kind>s/<id>.yaml`); header comment naming it the only write seam. Unit tests: not ok (`undefined`, wrong shape, `ok: false`), pending, no files, bad path; each leaves content and db unchanged. Spec: "Single write seam", "Refusals before writing"
- [x] 1.2 `save.ts`: write in order with `wx`, create the folders, `exists` vs `write` steps. Unit tests: recipe with new ingredient (texts equal, order of `saved`), existing-by-now id (hand file kept), nothing else created, no git. Spec: "Write order and exclusive creation"
- [x] 1.3 `save.ts`: undo (files newest first, the folder this call created, message naming files that cannot be removed). Unit tests: write fails on the second file, folder created by the call removed, undo failure names the file. Spec: "Undo on failure"

## 2. The import

- [x] 2.1 `save.ts`: call `importContent(db, paths)` after writing; success gives `imported`. Unit test with `migratedDb()` and fixture content: the new recipe and ingredient are in the database. Spec: "Import after writing"
- [x] 2.2 `save.ts`: import failure (errors, throw) undoes the files and returns step `import` with the import's errors unchanged. Unit tests: invalid file left by hand, unmigrated db, broken inbox photo; each compares files before/after and the db rows. Spec: "Import failure changes nothing"
- [x] 2.3 `save.ts`: `photoFolder` on each saved entry; unit test: folders for a recipe and an ingredient, no photo file created or changed. Spec: "Photos are returned, not handled"
- [x] 2.4 Unit test that every failure scenario resolves (never rejects) with the expected `step`. Spec: "Expected failures never throw"

## 3. Docs and checks

- [x] 3.1 `docs/content.md`: describe `save` (the only writer, order, never overwrites, undo, import, no git, photo folder returned) in the "Adding content" bullet; keep it short, link not repeat.
- [x] 3.2 Run the local checks (lint, formatting, types, unit tests).
