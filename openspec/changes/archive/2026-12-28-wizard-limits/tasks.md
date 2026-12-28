## 1. Back arrow

- [x] 1.1 Raise the bottom padding of `main.page` in `src/app.css` (design: Room for the arrow); update `src/app.css.test.ts` to check it is at least the arrow's `bottom` plus `height`, and at most 6rem.
- [x] 1.2 In `tests/e2e/browser/add-recipe.spec.ts` click "Avanti"/"Salta" and "Salva la ricetta" instead of pressing Enter, and remove the comment about the arrow (not runnable in the sandbox: lint and types only).

## 2. Limits of the numbers

- [x] 2.1 Define the three maxima once and use them in the field catalogue, with the hints of the spec; update the unit tests of fields, wizard, screens and stored draft (30/31, 2880/2881, 1e20, stored 150).
- [x] 2.2 Use them in the import check; extend the import tests and the "same verdict as the import" test with the new limits.
- [x] 2.3 Tests of the save: each value over a limit, and 1e20, answers 400 with the field's error and writes nothing.
- [x] 2.4 State the ranges in `content/templates/recipe.yaml` and `docs/content.md` (Save); check that no fixture or test content exceeds them.

## 3. Upload limit

- [x] 3.1 Count the bytes of the body in the save action (design: Counting the body), dropping the `Content-Length` check; update `src/routes/aggiungi/save.test.ts`: over and at the limit without the header, body cut before and after the limit, form still parsed.
- [x] 3.2 Add to `tests/e2e/add-wizard.spec.ts` the over-limit save on the production build, with `Content-Length` and chunked without it: 413, no connection error, nothing written; run that file only.

## 4. Photos

- [x] 4.1 Add to `src/lib/add-content/shrink.test.ts` the preparation of a 20 000 000-byte file.

## 5. Docs and checks

- [x] 5.1 Update what `docs/manual-steps.md` says about clicking the wizard buttons or the room under the page, if anything.
- [x] 5.2 Run the local checks (lint, formatting, types, unit tests).
