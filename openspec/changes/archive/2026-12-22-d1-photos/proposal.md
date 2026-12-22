## Why

Photos are bundled into the build, so they are also public static files that would bypass the login, and a photo added without a rebuild could never be served. R2 is excluded (it needs a payment card, ADR 0004), so photos go in D1.

## What Changes

- Photo bytes are stored in D1, in one new table for recipes and one for ingredients.
- The first load writes the bytes of the photos of `PHOTOS_PATH`, and refuses a photo over 400 000 bytes.
- `/foto/...` answers from D1. The build-time photo glob is removed: the build holds no photo.
- `PHOTOS_PATH` is now fully honoured: the site serves what was loaded (`d1-read` evaluation, note 6).
- "Site command data update" no longer speaks of "previous data" (note 2).
- **BREAKING** for a local database already loaded: it gets no photo bytes, so its photos answer 404 until `data/d1` is deleted and the content loaded again.

Out of scope: adding or replacing photos from the site and shrinking them (`cloud-add`); access control and the cache headers of a closed site (`google-login`); removing `content/photos/` or the local commands (`yaml-backup`); checking photo dimensions or format beyond the extension; the other stale texts listed in `docs/roadmap.md`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `site-photos`: photos are served from the database; the build has no photo file.
- `recipe-schema`: tables for the photo bytes.
- `content-import`: the first load stores the photos and limits their size.
- `app-runtime`: wording of an import error in `npm run site`.

## Impact

Depends on `d1-read` (integrated). No new dependency. A new Drizzle migration; the import, the photo route, their tests, `README.md` and `docs/content.md`.
