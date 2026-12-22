## Context

- The summary posts one hidden `draft` field to `?/save`; the action parses it, runs `checkAddition`, then `save`, the only writer of content, which undoes its own files on failure.
- `shrink-photos.ts` holds the photo rules. The import leaves a photo already in the final form untouched, and skips an inbox photo older than its target.
- Every screen of the flow shares one `WizardState`, created in the `[kind]` layout; the summary component is destroyed when "Modifica" is opened.
- `adapter-node` refuses bodies over 512 KB unless `BODY_SIZE_LIMIT` is set.

## Goals / Non-Goals

**Goals:** one request saves texts and photos, all or nothing; one definition of the photo rules; little overlap with `summary-section-edit`.

**Non-Goals:** upload progress, resumable uploads, shrinking in the browser.

## Decisions

### One multipart request
The save form becomes `multipart/form-data` and carries the photos with the draft. A separate upload would need temporary files, their cleanup and a way to join them to the draft, and would break "nothing reaches the server before the save".

Entry names: `photo` for the item being added, `photo:<id>` for a new ingredient. The item's name does not depend on its id, so the photo survives a title change. The names are built by one shared pure function used by client and server.

### Files live in `WizardState`, outside the draft
The state keeps a map from entry name to `File`, apart from `draft`, so it never reaches `localStorage`. The summary's submit handler appends to the form data only the entries that apply to the current draft (the item and the pending ingredients). The file inputs have no `name`: a remounted input is empty, and the state is the only source. `discard()` clears the map.

### A separate section component
The section is a new component, `PhotosSection.svelte`, that `SummaryScreen.svelte` places once. This keeps the conflict with `summary-section-edit` to a few lines. `photoFolders` leaves the page load, the screen props and the labels; `photoFolderOf` stays, as `save` and the terminal use it.

### Server photo module
`src/lib/server/add-content/photos.ts` takes the form data and the items of the checked addition, and returns the shrunk photos or `PageError`s. It ignores entries for other items, so an existing ingredient's photo cannot be changed. It reads the format from the content, not from the name or the declared type, and accepts only JPEG, PNG and WebP: other decoders are not exposed to uploads.

Order in the action: parse, `checkAddition`, photos, `save`. A refused draft costs no image work. Photos are shrunk one at a time, to bound memory.

### Shrinking further
`shrink-photos.ts` exposes its encoding step with side and quality as parameters. The import keeps calling it once (1200, 80) and keeps its error. Uploads try 1200 px at quality 80, 70, 60, 50, 40, then quality 40 at 1000, 800, 600 and 400 px, always from the uploaded picture. Quality goes first because lost detail shows less than lost size on a phone photo. At 400 px and quality 40 even noise is far below 400 000 bytes, so the sequence always ends within the limit. A fixed sequence is preferred to a search: few steps, predictable, easy to test.

The result is always in the import's final form, so the import that follows leaves its bytes alone.

### `save` writes the photos
`save` takes the shrunk photos as an optional fourth argument, so the terminal is unchanged. They are written after the YAML files, with the same exclusive creation and the same undo list; folders made on the way (also `photosPath` itself) are undone too. Letting the import shrink the raw upload instead would apply its 400 KB error, and would need the original in `data/` or in git.

### Body limit
`package.json` (`start`) and `scripts/site.ts` set `BODY_SIZE_LIMIT` to `100M` when unset. 100 MB holds about ten large phone photos; unlimited would let one request exhaust the memory, since the body is held there. The browser checks a total of 100 000 000 bytes, below `100M` (104 857 600), which leaves room for the draft and the multipart overhead. `npm run dev` has no such limit.

A body over the limit makes reading the form data fail inside the action. It is not possible to tell this reliably from another broken body, so every read failure answers 413 with a text saying "potrebbero". The connection may also be cut before the answer arrives: the submit handler then shows the same text instead of the default error page, which would drop the summary.

## Risks / Trade-offs

- [Uploaded original not kept: only the shrunk photo remains] → agreed with the human; the person keeps the original on their device.
- [No guard on the write pages, and now larger bodies] → loopback only by default; the roadmap idea about sharing already requires blocking them.
- [HEIC files are refused] → iPhones convert to JPEG when the control accepts only JPEG, PNG and WebP; from a Mac the error names the accepted formats.
- [`sharp` is a dev dependency, now used by a request] → the action already loads it through `save` and the import; the e2e upload on the production build checks it.
- [Parallel edits of `SummaryScreen.svelte`] → separate component, small insertion.
