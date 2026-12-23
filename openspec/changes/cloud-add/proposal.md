# Proposal

## Why

Adding has been suspended since the content moved to D1 (ADR 0005). Friends and family must be able to add recipes from the site, with no computer of the owner involved.

## What Changes

- The save of `/aggiungi` works again: a recipe with its new ingredients, or an ingredient alone, is checked and written to D1, all or nothing, then its page opens. Only for users who can add.
- The check of an addition reads the database instead of the YAML files, with Italian errors.
- Photos are shrunk in the browser before they are sent, because `sharp` does not run on Workers. They are stored as JPEG; the photos of the first load stay WebP.
- The limits of an upload change: at most 20 photos, 400 000 bytes each (was 100 MB in total).
- Every recipe added is recorded in the activity log.
- The "saving is suspended" texts go. `npm run content:add` still adds nothing and points to the site.

Depends on: `d1-photos`, `user-roles` (integrated and archived).

Out of scope: editing or deleting content and photos; the author and link fields (`recipe-origin`); deploy (`cloud-deploy`); YAML backup and removal of the local commands (`yaml-backup`); logging ingredients added alone; adding courses, categories, units or tools; the other leftovers listed in `docs/roadmap.md`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `content-add-save`: adding writes to the database, all or nothing, instead of being suspended.
- `content-add-core`: the check runs against the database, no longer on YAML files.
- `content-add-terminal`: the message points to the site.
- `site-add-wizard`: the save action, the choice page without the notice, photos prepared in the browser, new upload limits.
- `site-photos`: a photo can be JPEG or WebP.
- `activity-log`: added recipes are recorded.

## Impact

`src/lib/server/add-content/`, `src/lib/server/content/write.ts`, `src/lib/add-content/`, `src/routes/aggiungi/`, the photo route, `scripts/add-content.ts`, their tests, `README.md`, `docs/content.md`, `docs/manual-steps.md`. No new dependency and no migration.
