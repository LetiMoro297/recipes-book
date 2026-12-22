## Context

The photo route looks up the name stored in D1 in a build-time glob of `content/photos/` (`d1-read` design §8). D1 limits: 2 MB per value, 500 MB per database (free plan). Workers free plan: 10 ms of CPU per request; waiting on D1 does not count. A BLOB column is returned as a plain `Array` of numbers.

## Goals / Non-Goals

**Goals:** photos only in D1; no photo in the build; cheap enough to serve on the free plan.

**Non-Goals:** as in the proposal.

## Decisions

### 1. Base64 text, not BLOB
Measured in Node while planning, decoding a 400 000-byte photo from the JSON of a result: BLOB (array of numbers) 3.1 ms, hex 0.5 ms, base64 0.2 ms. The BLOB figure leaves out D1's own array conversion, so it takes a large share of the 10 ms. Base64 costs a third more space: 533 KB per photo at most, about 900 such photos in 500 MB.
Decode in the Worker with `Uint8Array.fromBase64`; not tried in `workerd`: if it is missing there, use `atob`. `Buffer` would need the `nodejs_compat` flag.

### 2. Separate tables, one per kind
A column on `recipe` / `ingredient` would be loaded by every query that selects whole rows, so by every list page. Two tables (not one with a kind column) keep real foreign keys and cascade. Names in the spec `recipe-schema`.

### 3. The `photo` column stays
Pages and `photoPath` use it to know whether there is a photo; changing it would touch every page for no behaviour. The import writes column and bytes in the same batch, so they agree. `cloud-add` must do the same.

### 4. Route and import
The route makes one query by id on the table of its section; the stored name plays no part. The response headers stay as they are (the closed site's caching belongs to `google-login`).
The import's reader provides the bytes (it stays the only code reading the folders); the size check is one of the validation errors; the two photo tables join `contentTables`, after their owners.

## Risks / Trade-offs

- [One batch now carries all the photos, about 0.4 MB of text today] → D1 limits each statement, not the batch; one row per statement. Only the local database is loaded this way so far.
- [Photos count against D1 storage and its backup] → far within the limit for this use; `yaml-backup` decides what it exports.
- [`google-login` also adds a migration] → whoever merges second drops its own generated migration and snapshot and runs `npm run db:generate` again on the merged schema. Neither has been applied anywhere shared. Schema additions go at the end of `schema.ts`.

## Migration Plan

A database already loaded gets the empty tables and keeps its `photo` names: photos answer 404. Stop the server, delete `data/d1`, start again. Nothing is lost that is not in `content/`, since adding is suspended. Nothing is published yet, so no other database exists.

At archive time, the Purpose of `openspec/specs/site-photos/spec.md` ("in the repository when the site was built") must be updated to "stored in the database": a delta cannot change it.
