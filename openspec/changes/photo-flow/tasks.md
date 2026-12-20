## 1. Inbox path and reading

- [ ] 1.1 `paths.ts`: `defaultPhotosInboxPath` (`PHOTOS_INBOX_PATH`, default `data/photos`) and its use by `npm run content:import` and the start import (`command.ts` and where `defaultPhotosPath` is used); extend `paths.test.ts` (default, custom). Spec: content-files "Configurable paths"
- [ ] 1.2 `read.ts`: read the inbox like the photos folder (same layout checks, a missing folder is no error), as a second set of photo names in the snapshot; unit tests in `read.test.ts`, with `test-support.ts` updated
- [ ] 1.3 `validate.ts`: check the inbox photos with the existing photo checks (id, kind, duplicates, extension) and the "two photos" rule across the two folders; return the inbox photo files with their target. Unit tests in `validate.test.ts`: orphan, other kind, two in the inbox, `lasagne.png` + `content/…/lasagne.jpg` (error), `lasagne.png` + `content/…/lasagne.webp` (ok), wrong extension, folder, file outside the two subfolders

## 2. Shrinking and writing

- [ ] 2.1 `shrink-photos.ts`: for the inbox, return the bytes also for a photo already in final form, and give each photo its target in `content/photos/<kind>/<id>.webp`; unit tests in `shrink-photos.test.ts`: 4000×3000 JPEG → 1200×900 WebP at the target, final WebP copied unchanged, unreadable and too heavy errors name the inbox file
- [ ] 2.2 Skip rule: an inbox photo whose target exists and is not older is skipped (not read, not decoded); a newer one is shrunk; unit tests with set modification times, including "skipped photo is not checked"
- [ ] 2.3 `import.ts`: shrink the inbox photos, merge the errors, and only without any error write the targets (temporary name, rename; the originals untouched), then the database with `photo` `<id>.webp` for ids with a photo in either place; unit tests in `import.test.ts`: inbox JPEG → WebP and `photo` column, original unchanged (bytes, mtime), second import changes nothing, updated original replaces the WebP, error elsewhere writes nothing, no inbox folder

## 3. End to end

- [ ] 3.1 E2E (`npm run test:e2e -- <file>`, extending the file of the import command): with a temporary `PHOTOS_INBOX_PATH` and `PHOTOS_PATH`, a large JPEG in the inbox becomes a WebP of at most 1200 px in the photos folder, the site serves it at `/foto/ricette/<id>`, and the original is unchanged; an inbox error prints `<file>: <message>` on the standard error with exit code 1

## 4. Content and docs

- [ ] 4.1 Templates and ingredient files: update the photo comments of `content/templates/recipe.yaml`, `content/templates/ingredient.yaml`, `content/ingredients/pasta.yaml` and `content/ingredients/olio.yaml` (drop the photo in `data/photos/<kind>/<id>.jpg`, also `.jpeg`, `.png`, `.webp`; the import shrinks it into `content/photos/`); update `templates.test.ts` to match the "Templates name the new place" scenario
- [ ] 4.2 `docs/content.md`: the table row and the "Photos" and "Import" bullets (flow from `data/photos/` to `content/photos/`, originals kept, skip rule, `content/photos/` still shrunk in place, errors); `README.md`: `PHOTOS_INBOX_PATH` in the variable table, the content and photos mentions; no text that says the import replaces the original of a photo dropped in `data/photos/`
- [ ] 4.3 Run `npm run lint`, `npm run format:check`, `npm run check`, `npm run test:unit`; manual steps in `docs/manual-steps.md` only if a "Photos" or "Writing content" step there mentions the photo place (update it)
