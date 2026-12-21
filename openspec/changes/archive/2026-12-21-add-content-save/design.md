## Context

`checkAddition` returns, for an `ok` result, `files` (`{kind, id, path, text}`, new ingredients first, the recipe last) and `pending`. `importContent(db, paths)` (`src/lib/server/content/import.ts`, used by `scripts/import-content.ts`) reads the content folder, validates it, and only when there is no error at all shrinks the photos and replaces the database content in one transaction. Both front ends need the same "write and import" step.

## The seam

`save` lives in **`src/lib/server/add-content/save.ts`** and is the only code that writes content files. The core stays read-only (`readExisting` is its one read). A later cloud move changes `save` and `readExisting`; the check, the drafts, the catalogue and both front ends do not change, because they only exchange the `CheckResult` and the `SaveResult`. The module header says so, and no other file may write under the content folder (`docs/content.md` states it).

## Signature

```
save(check: CheckResult, db: Db, paths: { contentPath; photosPath; photosInboxPath }): Promise<SaveResult>
```

`paths` is the object `importContent` already takes (front ends pass the `defaultContentPath()`, `defaultPhotosPath()`, `defaultPhotosInboxPath()` values, as `scripts/import-content.ts` does). The parameter is typed `CheckResult` but **validated at runtime**: a site form action may pass anything. Async because the import is.

```
SaveResult =
  | { ok: true; saved: { kind; id; path; photoFolder }[]; imported: { recipes; ingredients } }
  | { ok: false; step: 'check' | 'exists' | 'write' | 'import'; message: string /* Italian */; errors?: ContentError[] }
```

- `saved` is in write order. `photoFolder` is `<photosInboxPath>/<kind>s` (e.g. `data/photos/recipes`): the front end says "drop the photo as `<id>.<ext>` in `<photoFolder>`". `save` never touches photos.
- `step` tells which step failed: `check` (not an `ok` check result, an `ok` result with `pending` ingredients, no files, a file whose path is not `<contentPath>/<kind>s/<id>.yaml`), `exists`, `write`, `import`. `message` is Italian and names the id or the file. `errors` is present only for `import` and holds the import's own `ContentError[]` **as they are** (English, with path and line; the front ends may show them with `formatErrors`): translating them would duplicate the rules, as in the core.
- A failure never leaves a half state, so the result needs no "partly saved" case. If the undo itself fails (a file cannot be removed), the message says in Italian which files remain; this is the only case where the folder is not as before.

## Steps

1. **Validate the input**: `ok` true, no `pending`, at least one file, every path equal to `join(contentPath, kind + 's', id + '.yaml')`. Else `check`. Nothing is touched.
2. **Write**, in order, each file with exclusive creation (`flag: 'wx'`): never overwrites, and an id that appeared since the check (a hand edit, another process) is refused at the moment of writing, not by a stale earlier test. The `recipes`/`ingredients` folder is created if missing; the first folder this call created is remembered. `EEXIST` gives `exists` (message names the id); any other error gives `write`. On either, step 4 runs.
3. **Import**: `importContent(db, paths)`, the same function the `content:import` script calls (nothing is copied). It reads the folder (now with the new files), validates it all, and on success replaces the database in one transaction. If it returns `ok: false`, or throws, step 4 runs and the result is `import` with its errors (a throw becomes one `ContentError` with path `database`, as the import does itself).
4. **Undo** (only on failure): remove the files this call created, newest first, then the folder if this call created it. Files that already existed are never touched, because they were never written (`wx`).

## The database on failure

The import changes the database only after every error check passed, and then in a single transaction (`replaceContent` rolls back on any failure). So an import that fails leaves the database exactly as before, and `save` has nothing to undo there. The import also writes shrunk photos into `content/photos/` before the transaction; that is the import's own, idempotent, derived output (a photo is only imported if one was dropped in the inbox) and `save` does not undo it. The content files are the single thing `save` creates and removes.

## Choices

- **Reuse the import, no copy**: after a successful import the site and the terminal (which read the database) show the new content. If a hand edit or an inbox photo makes the import fail, the whole addition is undone: the person fixes the cause and tries again; nothing is left half added.
- **No re-check by `save`**: it trusts the `ok` result for the file contents; exclusive creation plus the import (the authority) catch a change since the check. The import failing on a content error that appeared meanwhile is undone like any other failure.
- **No git, no commit**: the files stay in the working tree for the human to commit.
- **Never throws** for an expected failure (I/O errors, import errors, a database failure): every `await` and `fs` call is inside a `try`.

## Tests

Unit tests next to the code, with `project()` (temporary content folder, photo folders inside the temp root) and `migratedDb()` (temporary database, `replaceContent` of the fixture content first). The content folder is compared before and after (list of files and their texts) and the database by its content rows. Real `content/` and `data/` are never used. One test per failure path: refusals (not ok, pending, bad path), exists (at write time, even if the check was ok), a write failure on the second file (the first is removed), an import failure (a hand-broken file or a broken inbox photo: files removed, database unchanged), a database failure (unmigrated db: files removed), and the undo that leaves nothing behind (including the folder it created).

## Runtime dependencies

None new: `node:fs`, `node:path`, the existing `importContent`.
