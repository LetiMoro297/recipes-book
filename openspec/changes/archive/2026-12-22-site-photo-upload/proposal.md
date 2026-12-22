## Why

The add wizard ends by telling the person to copy photo files into a folder by hand, named after ids they must read off the page. Choosing the photo in the summary makes a recipe complete in one go.

## What Changes

- The wizard summary gets a "Foto" section: one optional photo for the recipe and for each new ingredient, or for the ingredient added alone. It replaces the folder instructions.
- The chosen files stay in memory while moving between the screens of the flow (e.g. "Modifica", "Correggi"). They are not in the stored draft: a reload loses them.
- On save the server shrinks each photo with the import's rules (1200 px, WebP quality 80, no metadata, 400 KB). One still too heavy is shrunk further instead of refused.
- The photo is written only to the photos folder (`content/photos/`) together with the YAML files, and undone with them on failure. No copy goes in `data/`.
- The server accepts requests up to 100 MB by default (it was 512 KB).

Out of scope:

- Adding, changing or removing the photo of an existing recipe or ingredient.
- Photos in the terminal command, and any change to the `data/photos/` inbox or to the import, whose error for a photo over 400 KB stays.
- HEIC and other formats, previews, cropping, and keeping the files across a reload.
- The edit links of the summary (`summary-section-edit`).

Dependencies: none. `summary-section-edit` runs in parallel and edits the same summary component: whichever merges second resolves a small conflict.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `site-add-wizard`: the photo hint is replaced by the "Foto" section, the files kept in memory, and the upload with the save.
- `content-add-save`: `save` also writes the shrunk photos it is given, and undoes them on failure.
- `content-files`: the inbox is no longer the only way to add a photo.
- `app-runtime`: request size limit of `npm start` and `npm run site`.

## Impact

- Code: `src/lib/add-content/` (summary, wizard state, new photo section), `src/lib/server/add-content/` (`save.ts`, new photo module), `src/lib/server/content/shrink-photos.ts` (shared encoding), the step page and its action, `src/lib/labels.ts`, `package.json` (`start`), `scripts/site.ts`.
- Docs: `README.md`, `docs/content.md`, `docs/manual-steps.md`.
- No new dependency, no schema change.
