## Iteration 1 — 2026-12-21 — PASS

### Alignment
- The proposal, both delta specs, `design.md` and `tasks.md` agree with each other. `openspec validate photo-flow --strict` passes.
- No delta contradicts or duplicates a main requirement. "Photo files in git" and "Configurable paths" are MODIFIED. "Photo inbox" and the three `content-import` requirements are ADDED.
- ADR 0004 ("the import replaces the original") is no longer true for inbox photos. The proposal already lists this under "For the human" and leaves it to `remove-adr-0004`, so it is not a finding.

### Checks run
| Command | Result |
|---|---|
| `openspec validate photo-flow --strict` | valid |
| `npm run lint` | no errors |
| `npm run format:check` | all files formatted |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 45 files, 515 tests passed |
| `npm run test:e2e -- e2e/site-command.spec.ts` | 16/16 passed, including the 3 new "photo inbox" tests |
| `git status` after the checks | clean |

### Completeness
Tasks: 10/10 done and verifiable in the diff. Requirements: 5/5 implemented (the two content-files requirements and the three content-import requirements).

### Scenarios
| Requirement | Scenario | Satisfied | Evidence |
|---|---|---|---|
| Photo inbox | Inbox is ignored | yes | `src/project.test.ts` (`git check-ignore data/photos/recipes/lasagne.jpg`) |
| Photo inbox | No inbox | yes | `read.ts` `entries()` returns `[]` for a missing folder. Tested in `read.test.ts`, and by the e2e runs with an empty inbox |
| Photo files in git | Templates name the new place | yes | `templates.test.ts`, 4 files checked |
| Configurable paths | Custom paths, default photo inbox | yes | `paths.ts:3`, `paths.test.ts`, e2e with a custom `PHOTOS_INBOX_PATH` |
| Photo inbox import | Large JPEG in the inbox | yes | `import.test.ts` "writes the WebP… leaves the original" checks 1200×900, the `photo` column, and the original's bytes and mtime |
| Photo inbox import | Ingredient photo (`aglio.PNG`) | partly | Same code path as recipes, but no test uses an ingredient inbox photo through the import (see notes) |
| Photo inbox import | Final WebP in the inbox | yes | `shrink-photos.ts` `{ bytes: input }` for an inbox photo. `import.test.ts` checks the bytes are identical |
| Photo inbox import | Replaces the tracked photo | yes | `validate.ts` omits the tracked photo from `photoFiles` when an inbox photo exists. `validate.test.ts:702`, plus the "newer original" import test |
| Skipped when up to date | Second import | yes | `import.ts` filters with `isUpToDate`. `import.test.ts` "changes no file on a second import" checks bytes and mtime |
| Skipped when up to date | Updated original | yes | `import.test.ts` "replaces the WebP when the inbox original is newer" |
| Skipped when up to date | Skipped photo is not checked | yes | `import.test.ts` "skips an inbox photo… without reading it" uses a heavy PNG with an older mtime and gets `ok` |
| Photo inbox checks | Orphan, other kind, two photos across folders | yes | `validate.test.ts:664-706`. The error names both files (`validate.ts`, `two photos for…`) |
| Photo inbox checks | Inbox errors | yes | `validate.test.ts:678` (`.heic`), `import.test.ts` (too heavy), `shrink-photos.test.ts` (unreadable) |
| Photo inbox checks | Error elsewhere | yes | `import.test.ts` "writes no photo when an error is elsewhere" |

The e2e tests cover the import command and the site: the inbox JPEG becomes a WebP of at most 1200 px, the site serves it, and an inbox error gives exit code 1 with `<file>: <message>` on stderr.

### Quality
- The code follows `design.md`: `PhotoFolder`/`PhotoFile` types, shared `readPhotos`, the same photo checks on both folders, `isUpToDate`, and an `inbox` flag in `shrinkPhoto` and `writePhotos`.
- The inbox originals are never deleted, because `writePhotos` filters on `!p.inbox`.
- All photos are only written after the full validation. There are no new dependencies and no dead code.
- `playwright.config.ts` and `e2e/support.ts` point the default inbox to a temporary folder, so a developer's own `data/photos` cannot affect the tests. This is reasonable.

### Blocking findings
None.

### Non-blocking notes
1. `content/templates/recipe.yaml:11`, `content/templates/ingredient.yaml:11`, `content/ingredients/pasta.yaml:11`, `content/ingredients/olio.yaml:11`: the line after the photo place still reads "The import shrinks it to <id>.webp (…) and replaces it." That is no longer true for an inbox photo, because the original is kept. Task 4.1 asked for "the import shrinks it into `content/photos/`". The test and spec scenario only check the place, so it passes. The wording could say "writes it to content/photos/<kind>/<id>.webp, your original stays".
2. `src/lib/server/content/validate.ts:~283`: an inbox photo together with a tracked `lasagne.WEBP` (uppercase extension) gives "two photos". The check is `basename(other) !== '<id>.webp'`, which is case-sensitive. The spec says "a format other than `.webp`", which suggests this should be accepted. It is a safe failure that errs towards an error. The `c.WEBP` risk in `design.md` implies the target is lowercase, so the choice could be made explicit.
3. No import-level test covers an ingredient photo from the inbox (scenario "Ingredient photo", `aglio.PNG`). The `ingredients` kind is only covered by the shared validate and read code.
4. `docs/content.md:12-13`: the new table rows are not aligned like the other rows. Prettier does not complain, so this is only cosmetic.
5. The spec scenario "Existing photos moved" says "3 photos". The repository tracks 10 `.webp` files under `content/photos/`, all within the limits (the unit test "holds WebP photos within the limits" passes). The scenario text comes from the main spec and was not changed by this change.
