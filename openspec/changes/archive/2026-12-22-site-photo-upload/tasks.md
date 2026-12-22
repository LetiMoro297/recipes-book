## 1. Photo rules

- [x] 1.1 In `src/lib/server/content/shrink-photos.ts`, make side and quality parameters of the encoding step, with the import's behaviour unchanged (existing tests pass untouched), and add the function that shrinks further until the photo fits. Tests: ordinary photo gives the import's bytes, orientation and metadata, noise fits with its proportions while the import still refuses it, a final WebP is unchanged, unreadable input.

## 2. Save

- [x] 2.1 Extend `save` with the optional photos: refusals, exclusive writing after the YAML files, folders, undo. Update its header comment. Tests: every scenario of "Photos written with the content" and the modified "Single write seam".

## 3. Upload on the server

- [x] 3.1 Add the shared pure module for the entry names, the control labels and the total size check, with the Italian texts in `src/lib/labels.ts`. Tests: names, labels, size boundary.
- [x] 3.2 Add `src/lib/server/add-content/photos.ts`: from form data and the items being created to shrunk photos or errors. Tests: missing, empty unselected, empty but named, text, GIF and SVG entries, entries for other items ignored, all errors reported together.
- [x] 3.3 Use it in the save action for both kinds, answer 413 when the body cannot be read, and drop `photoFolders` from the load. Tests in `src/routes/aggiungi/save.test.ts`: the scenarios of "Photos saved with the content", "Unreadable photo refused" and "Body refused by the server"; replace the `photoFolders` load test.

## 4. Summary

- [x] 4.1 Keep the chosen files in `WizardState`, apart from the draft: set, remove, the entries that apply to the current draft, cleared by `discard`. Tests: the state scenarios of "Chosen photos kept in memory".
- [x] 4.2 Add `PhotosSection.svelte` and place it in `SummaryScreen.svelte` instead of the folder instructions; remove the `photoFolders` prop and the unused labels. Render tests: recipe with a new ingredient, ingredient alone, chosen file with "Togli", no `data/photos` text.
- [x] 4.3 Make the form multipart, append the photos on submit, refuse a total over the limit, and show the upload error on the page when no valid answer arrives. Tests: form encoding in the render; submit logic that can be a pure function is tested as one.

## 5. Body limit

- [x] 5.1 Set the `BODY_SIZE_LIMIT` default of `100M` in the `start` script and in `scripts/site.ts`, keeping a value already set. Unit test: "Same default in both commands".

## 6. End to end and docs

- [x] 6.1 In `e2e/add-wizard.spec.ts`: a recipe and a new ingredient saved with photos and served at `/foto/…`, a 5 MB upload accepted by default, 413 with `BODY_SIZE_LIMIT=1K`, inbox unchanged. Run only this file.
- [x] 6.2 Update `README.md` (summary sentence, `BODY_SIZE_LIMIT` in the variables table), `docs/content.md` ("Adding content", "Site wizard", "Photos") and `docs/manual-steps.md` (replace "Photo hint"; add choose/replace/remove/reload, server stopped, look and phone with the section).
- [x] 6.3 Update the Purpose of `openspec/specs/content-add-save/spec.md`, which says that `save` handles no photo.
- [x] 6.4 Run the local checks: lint, formatting, types, unit tests.
