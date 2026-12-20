## Context

Already there (change `photos-in-content`, archived): `shrink-photos.ts` (`shrinkPhoto`, `shrinkPhotos`, `writePhotos`, constants 1200 px / quality 80 / 400 000 bytes) with its test; `import.ts` reads and validates, shrinks in memory, and only without errors writes the files in `content/photos/` and then the database; `read.ts`/`validate.ts` list and check `<PHOTOS_PATH>/{recipes,ingredients}` (id, kind, duplicates, extension, place); specs "Photo shrinking", "Photo already shrunk", "Photo size limit", "Unreadable photo", "Photo files change only without errors" in `content-import`; `docs/content.md` and the templates tell the human to put the photo in `content/photos/`. `sharp` is already a runtime dependency; `data/` is already in `.gitignore`.

This change adds: the drop folder `data/photos/`, the step that turns its photos into `content/photos/<kind>/<id>.webp`, the skip rule, and the docs.

## Decisions

**Drop folder.** `data/photos/{recipes,ingredients}/<id>.<ext>`, the layout of `content/photos/`. It is `data/photos/` by default and `PHOTOS_INBOX_PATH` changes it (as `PHOTOS_PATH` does for `content/photos`); `paths.ts` gets `defaultPhotosInboxPath`. A missing folder means no inbox photos, no error: on a fresh checkout or in CI `data/photos/` does not exist. `.gitignore` already ignores `data/`; a scenario guards it.

**Originals are never touched.** Unlike the photos in `content/photos/`, the files in `data/photos/` are the human's originals: the import only reads them. The first import writes the WebP; deleting `data/photos/<id>.jpg` later does not remove `content/photos/…/<id>.webp` (the human deletes it in git).

**Matching.** Same rules as `content/photos/`, reusing the checks in `validate.ts` on the inbox listing (same messages, the path names the inbox file): id of an existing recipe or ingredient of that kind, one file per id in the inbox whatever the extension, extensions `.jpg .jpeg .png .webp` ignoring case, no folders, nothing outside `recipes/` and `ingredients/`. Cross-folder rule: an id with a photo in the inbox and a photo in `content/photos/` of another extension than `.webp` is "two photos for `<id>`" (it would end as two files for one id); an inbox photo and a `content/photos/<id>.webp` is fine, the inbox one replaces it when newer.

**Skip rule (idempotence).** An inbox photo is skipped, not even decoded, when `content/photos/<kind>/<id>.webp` exists and its modification time is not older than the inbox file's. Otherwise it is shrunk and written. Why mtime and not a content comparison: encoding is expensive and a rule on dates is enough for one person; replacing the original (a new copy has a newer date) re-imports it. A checkout of git gives the WebP a new date, so it never goes back to an old inbox file by mistake. A skipped photo still counts as the photo of its id for the `photo` column.

**Shrinking.** `shrinkPhoto` returns "nothing to do" for a photo already in final form, which is right for `content/photos/` but not for the inbox, where the bytes must be written even if the original already is a final WebP (they are copied unchanged). The module gets a way to say "always return the bytes" (for example a flag, or a separate small function sharing the pipeline); the rules of 1200 px, quality 80, no metadata and 400 000 bytes are unchanged. `shrinkPhotos` takes the inbox photos with their target path in `content/photos/` instead of next to the source.

**Order inside the import.** Unchanged: read and validate, shrink in memory (errors merged with all the others), and only without any error write. Writing: inbox photos are written to their targets (temporary hidden name, then rename; nothing is deleted); `content/photos/` in-place photos as today; then the database. The `photo` column is `<id>.webp` for every id that has a photo in either place.

**Photos in `content/photos/` stay supported** (shrunk in place, original replaced, as specified now): a safety net for photos that reach git by hand, and the existing specs and tests keep holding.

**New runtime dependencies:** none (`sharp` is already used).

## Risks

A name that differs only in case between inbox and `content/photos/` (`c.WEBP` on macOS): the target is always lowercase `<id>.webp`, so no clash; the existing write order for in-place photos is unchanged.
