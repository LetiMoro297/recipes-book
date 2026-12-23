# Tasks

## 1. Check and rows

- [x] 1.1 Parsers in `submit.ts`: trim texts, blank ones count as missing; unit tests of "Blank texts are missing answers"
- [x] 1.2 Rewrite `check.ts` as a pure function giving rows or Italian errors, and `existing.ts` as one database batch (design §1); remove what is no longer used; unit tests of the `content-add-core` scenarios, with the verdict compared to the import's through `serialize.ts`

## 2. Save

- [x] 2.1 `write.ts`: statements shared by the first load and the save, base64 without `Buffer`; the import's tests still pass
- [x] 2.2 `save.ts`: one batch with content and the `add_recipe` log entry (design §2, §8); unit tests: same rows as the first load, log entry, nothing written on a failure in the middle; `npm run db:generate` gives no migration
- [x] 2.3 Conflicts: second check after a failed write (design §3); unit tests for a recipe and a new ingredient added in between, the retry, and at most 5 D1 calls with the session

## 3. Photos on the server

- [x] 3.1 Format from the first bytes; the photo route answers `image/jpeg` or `image/webp`; unit tests of both
- [x] 3.2 Photos in the save: only those of the addition, checked and stored with the `photo` column; unit tests: valid, missing, empty, of something else, not a JPEG, 400 000 and 400 001 bytes, 20 and 21 photos

## 4. Action and pages

- [x] 4.1 `?/save`: guard, 10 MB limit, body, parse, save, 303 or errors with their statuses; rewrite `save.test.ts`; keep the count of `guard.test.ts` right (no load or action is added)
- [x] 4.2 Remove the suspended notice and texts from the choice page and `labels.ts`; new error texts there; update the page tests
- [x] 4.3 `npm run content:add` points to the site; update its test

## 5. Photos in the browser

- [x] 5.1 Shrinking module: sizes and attempts as pure code with decoder and encoder passed in, plus the canvas implementation (design §4); unit tests of the sizes, a heavy photo and an unreadable one
- [x] 5.2 `WizardState` prepares the chosen photo (design §6); unit tests: preparing, error keeping the earlier photo, two quick choices, "Togli" while preparing
- [x] 5.3 Summary: "Preparo la foto…", error at the control, save button disabled meanwhile, limit of 20 photos, new text when no answer arrives; tests of the markup

## 6. End to end and docs

- [x] 6.1 `e2e/add-wizard.spec.ts` on the production build: recipe with a new ingredient and photos, ingredient alone, refused drafts, a `read` user, restart, no file written; also run `e2e/bundle.spec.ts`
- [x] 6.2 `README.md` (adding works, the log), `docs/content.md` (adding, photos of the site, checks), `docs/manual-steps.md` (replace the "Suspended", "Draft kept" and "server stopped" steps; add saving from the browser and photos in Safari and Chrome); no text says any more that adding is suspended
