## Why

The core (`add-content-core`) only checks an addition and returns the files to write. Something must put them in the content folder and make the site see them. That must be one place only: hosting is undecided and a cloud database as the source of truth is a possible later move, which must then change `save` (and `readExisting` of the core) and nothing else.

## What Changes

- **`save`**: the single function that writes content. It takes an `ok` check result, creates its YAML files (new ingredients first, the recipe last), then runs the existing import so the database shows them.
- **Refusals** without touching anything: a result that is not an `ok` check result, an `ok` result with `pending` ingredients, a file whose id exists by now (files are created exclusively, never overwritten).
- **All or nothing**: if a write or the import fails, every file this call created is removed and the content folder is as before; the database is never half changed (the import replaces it all or not at all).
- **Typed result**: the saved files (kind, id, path, and the folder where the person drops the photo), or an Italian error with the step that failed. Never throws for an expected failure.
- No git: files stay uncommitted in the working tree.
- `docs/content.md` describes `save`.

Out of scope:

- Any front end: terminal command, site pages (`add-terminal-command`, `add-site-wizard-*`).
- Photos: `save` does not read, write or move them; it only returns where they go.
- Any git code, commit or push.
- Editing or overwriting an existing recipe or ingredient.
- Any change to the core's check, to `validate.ts`, to the import or to ADR 0002.
- A cloud or database-backed store (only the seam is kept obvious).
- Locking against two simultaneous additions (single-user app; exclusive creation still refuses a clash on the same id).

## Dependencies

`add-content-core` (done). Depended on by `add-terminal-command` and `add-site-wizard-shell` → `add-site-wizard-lists` → `add-site-wizard-finish` (not planned here).

## Capabilities

### New Capabilities

- `content-add-save`: writing a checked addition to the content folder, undoing it on failure, and importing it.

### Modified Capabilities

None. (`content-add-core` already says its functions write nothing; `save` is outside the core.)

## Impact

New module `src/lib/server/add-content/save.ts` with its unit tests; `docs/content.md`. No new dependency (`node:fs` and the existing import), no migration, no route, no script.
