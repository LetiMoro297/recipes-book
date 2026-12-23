# Design

## Context

The wizard, the parsers of untrusted drafts and the photo controls exist; the save action answers 503. `checkAddition` works on YAML files read from disk and runs `validate`, which uses `node:path` and `yaml`: neither files nor Node modules are available in the Worker (no `nodejs_compat`).

Limits read in the Cloudflare docs on 2026-12-23, free plan: 10 ms of CPU per request (waiting for D1 is not counted), 128 MB of memory, 50 D1 queries per request with a `batch()` counting as one, 100 parameters per statement, 2 MB per value. A batch is one transaction.

## Goals / Non-Goals

**Goals:** one short path from draft to rows; no Node module in the Worker's add code; at most 5 D1 calls per save.

**Non-Goals:** a general "write content" API for editing; checking the pixels or the dimensions of a received photo.

## Decisions

### 1. The check works on drafts and database names, not on YAML
`check.ts` is rewritten as a pure function: it takes the parsed addition and what exists (ingredient ids and names, whether the recipe id is taken) and returns either the rows to write (the `Ingredient` and `Recipe` types of `content/types.ts`) or errors. The parsers already cover types, ranges, options and entries; the check adds only the rules of "Rules of the full check", reusing `index-key.ts`. `existing.ts` becomes one database batch. Files, placeholders and `contentErrors` go, and `pageErrors` with them where unused.
*Alternative*: rebuild YAML of the whole database and run `validate`: reuses the rules, but costs CPU that grows with the content and brings `yaml` and `node:path` into the Worker.
The risk of two rule sets drifting is covered by a test: the same drafts, turned to YAML by `serialize.ts`, get the same verdict from `validate`, and the same rows. `serialize.ts` therefore stays, used only by tests for now; `yaml-backup` may use it.

### 2. One writer of content rows
`write.ts` exposes the statements for a set of ingredients and recipes; the first load and the new `save.ts` both use them. One row per statement, as today: a batch counts as one query. Its base64 encoding moves from `Buffer` to `Uint8Array.toBase64()`, the counterpart of `fromBase64` already used by the photo route; `Buffer` does not exist in the Worker.
`save.ts` is the only module of the site that writes content. Its batch: ingredients, recipe, photos, log entry.

### 3. Conflicts are found by the database
Calls of a save: session, choices, existing, write, and only after a failed write, existing again. The primary keys and the unique name index make the batch fail on a conflict; `save.ts` then reads what exists and checks again: errors → 400, none → the generic 500. No parsing of D1's error text.
On this second check only, a new ingredient of a recipe that now exists gets its own message ("salva di nuovo per usarlo"): at the next save the parser no longer sees it as pending, and uses the existing one.

### 4. JPEG for the photos of the site
Safari cannot encode WebP from a canvas: it silently returns PNG (MDN: an unsupported type gives `image/png`; compatibility data: WebP not supported in Safari, iOS included). A WebP encoder in WebAssembly would be a new dependency. So every browser produces JPEG: one path, one format to check.
Decoding with `createImageBitmap` (applies the EXIF orientation), drawing on a white canvas, `toBlob('image/jpeg', quality)`. Qualities 0.8, 0.6, 0.4 at 1200 px, then the same with sides reduced by a quarter each time. Every photo is encoded again, small ones too: that is what removes the metadata. The resulting blob's type is checked.
The pure part (sizes, order of attempts) takes the decoder and encoder as parameters, so that it is tested in Node; the canvas part is a manual step.
The `accept` attribute keeps its three formats: iOS then converts HEIC to JPEG by itself.

### 5. Format told by the bytes
The route reads the format from the first bytes (`FF D8 FF` → JPEG, otherwise WebP), with one shared function that the save uses to refuse what is not a JPEG. No format column, so no migration. The `photo` column gets `<id>.jpg`; it only says that there is a photo.

### 6. Preparation belongs to `WizardState`
A photo is prepared when chosen, not at the save: an unreadable file is known at once. `WizardState` holds, per control, the prepared file (with the original name, to show it), and "preparing" or an error; a counter per control makes the last choice win. Preparation goes on when the person moves to another screen.

### 7. Upload limits
20 photos of 400 000 bytes are 8 MB, plus the text: 10 MB is enough. The `Content-Length` check comes before the body is parsed, to keep a hand-made request from filling the 128 MB of memory. A body over the limit is read and discarded as a stream (`await request.body?.pipeTo(new WritableStream())`), then the answer is 413. Answering while the body is still being sent was tried on the production build (`vite preview`): the client often got 500, `ECONNRESET` or `EPIPE` instead of 413; discarding it first gave 413 40 times out of 40. Only the photos of the addition count: the ignored ones do not.

### 8. Log entry
A new value `add_recipe` of `activity.action`, with the recipe id in `detail`. `action` has no `check` in SQL, so there is no migration (`npm run db:generate` must report no change). No foreign key to the recipe: the log survives a deletion.

## Risks / Trade-offs

- [A save whose answer is lost, then repeated, says that the recipe already exists] → True and harmless: nothing is duplicated, the draft is kept.
- [10 ms of CPU cannot be measured locally] → Few parsing steps and native base64; to be watched after `cloud-deploy`. If a very long recipe goes over, the request fails and nothing is written.
- [Real encoding in Safari is not covered by automated tests] → Manual step on an iPhone, possible only once the site is online or served over HTTPS on the local network; until then Safari on the Mac.
- [JPEG is a little heavier than WebP at the same quality] → Same limit of 400 000 bytes for each photo.
- [The first load accepts only `.webp`] → Unchanged here; `yaml-backup` must export `.jpg` photos too.

## Migration Plan

No schema change and nothing online yet. A local database already loaded works as it is.

At archive time update the Purpose of `content-add-save` (adding writes to the database), `content-add-core` (no longer "the check with the import's own rules" nor shared with the terminal), `content-add-terminal` (it points to the site) and `site-add-wizard` (the save is no longer suspended): a delta cannot change them.
