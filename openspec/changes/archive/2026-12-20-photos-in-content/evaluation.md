# Evaluation: photos-in-content

## Iteration 1 — 2026-12-20 — PASS

The change does what its plan asks, and I found nothing blocking. The only failing tests are the 7 base-branch failures you already flagged (the change branch predates `fix-flaky-migrate-test`).

### Alignment
The proposal, design, tasks, delta specs (`content-files`, `content-import`, `site-photos`) and ADR 0004 agree with each other. ADR 0004 replaces only the photos point of ADR 0002, which stays Accepted, as the proposal says. The REMOVED requirement "Photos" is replaced by "Photos in git", so no requirement is duplicated.

### Checks run
| Command | Result |
|---|---|
| `openspec validate photos-in-content --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 432 passed; 7 failed, all in `src/pr-template.test.ts` (the known base issue) |
| `npm run test:e2e -- e2e/site.spec.ts e2e/recipe-page.spec.ts e2e/ingredient-page.spec.ts e2e/card-index.spec.ts` | 45/45 passed |
| `npm run content:import`, then `git status` | 1 recipe and 3 ingredients imported; worktree stays clean, so the photos are already in their final form |
| `sharp` metadata of the 3 committed photos | all WebP, no metadata: 458×458 / 6 878 B, 1200×1200 / 41 762 B, 1000×667 / 103 256 B |

### Completeness
Tasks: 11/11, all ticked and actually done. Requirements: 9/9 (6 added, 3 modified).

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Photo shrinking | Large landscape JPEG, orientation applied, metadata removed, small photo not enlarged, quality 80, extension and case | yes | `shrink-photos.ts:24-43`; `shrink-photos.test.ts:27,37,53,65,71,149`; `import.test.ts:145,155` |
| Photo already shrunk | Second import, photo already in the right form, WebP with metadata | yes | `shrink-photos.ts:16-21`; `shrink-photos.test.ts:81,86`; `import.test.ts:179` |
| Photo size limit | Photo too heavy, boundary at 400 000 bytes | yes | `shrink-photos.ts:11,36`; `shrink-photos.test.ts:117,135` |
| Unreadable photo | Empty photo, text named as an image | yes | `shrink-photos.test.ts:106,112`; `import.test.ts:226` |
| Photo files change only without errors | Error elsewhere, one bad photo | yes | `import.ts:21-26`; `import.test.ts:191,207` |
| Photo checks and All or nothing | Paths updated; "Photos set the column" gives `lasagne.webp` | yes | `validate.ts:241-243`; `import.test.ts:47,107` |
| Photos in git | Photos are in git, existing photos moved, templates name the new place | yes | `project.test.ts:25`; `import.test.ts:239`; `templates.test.ts:42` |
| Configurable paths | Default photos folder | yes | `paths.ts:2`; `paths.test.ts` |
| Photo route | Served from the tracked folder | yes | `e2e/site.spec.ts:135` |

### Quality
- The code follows `design.md`: one new module that works in memory, and an import order of "check everything, then write the new photos, delete the originals, rename, then write the database".
- Files that differ only in letter case (`c.WEBP` → `c.webp` on macOS) are handled through a hidden temporary name, which the reader ignores.
- No new runtime dependency, no dead code, nothing outside the change's scope.

### Blocking findings
None.

### Non-blocking notes
1. `import.ts:24-31`: if writing the photos fails partway (for example, disk full), the error still says "the database was not changed". That is true, but some photo files may already have changed. Per the design, the next import accepts whatever state is left behind.
2. `validate.test.ts:506` and `test-support.ts:102` still use `'data/photos'` as a fake folder name in fixtures. It is harmless, but `content/photos` would be more consistent.
3. Task 3.1 lists `e2e/ingredient-list.spec.ts`, which the change did not touch. It contains no photo fixture, so nothing was needed there.

## Iteration 2 — 2026-12-20 — PASS

### Alignment
The artifacts agree with each other (proposal, design, tasks and the three delta specs), with the new ADR 0004 and with ADR 0002, which stays Accepted: the proposal says 0004 replaces only the photos point of 0002. No delta spec contradicts or duplicates an existing requirement. The main specs that still mention `data/photos/` are those the deltas modify or remove; they are updated at archive.

### Checks run
| Command | Result |
|---|---|
| `openspec validate photos-in-content --strict` | valid |
| `npm run lint` | pass (exit 0) |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 43 files, 459 tests passed |
| `npm run test:e2e -- e2e/site.spec.ts e2e/server.spec.ts e2e/site-command.spec.ts` | 29 passed |
| The 3 photos in `content/photos/` read with sharp | all WebP, longest side ≤ 1200 px (1000×667, 458×458, 1200×1200), ≤ 400 000 bytes, no metadata |
| Import on a temporary copy with `pasta-aglio-olio.WEBP` (upper case) | succeeds; only `pasta-aglio-olio.webp` is left, no temporary file |
| `git status` | clean |

### Completeness
Tasks: 11/11 ticked and actually done. Requirements: 11/11 implemented.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence |
|---|---|---|---|
| Photo shrinking | large, orientation, metadata, not enlarged, quality 80, extension and case | yes | `shrink-photos.ts:25-43`, `shrink-photos.test.ts` |
| Photo already shrunk | second import, already in the right form, WebP with metadata, JPEG named .webp | yes | `isFinal` in `shrink-photos.ts:16-21`, `import.test.ts` |
| Photo size limit | too heavy, boundary 400 000 / 400 001 | yes | `overLimit`, `shrink-photos.test.ts` |
| Unreadable photo | empty file, text named as an image | yes | `catch` block in `shrinkPhoto`, tests |
| Photo files change only without errors | error elsewhere, one bad photo | yes | `import.ts`: `writePhotos` only if `all` is empty; `import.test.ts` |
| Photo checks / All or nothing | new paths, result is `.webp` | yes | `validate.ts:265-267`, tests |
| Photos in git | in git, existing photos moved, templates | yes | `project.test.ts`, `templates.test.ts`, photo check above |
| Configurable paths | default `content/photos` | yes | `paths.ts:2`, `paths.test.ts` |
| Photo route | served from the tracked folder | yes | `e2e/site.spec.ts:135` |

### Quality
The code follows `design.md`: `shrink-photos.ts` is separate from the disk; order "write the new file, delete the original, then the database"; hidden temporary file before the rename. Concise and idiomatic; no new dependencies; nothing out of scope.

### Blocking findings
None.

### Non-blocking notes
1. `docs/adr/0002-content-as-yaml-files-in-git.md:15` still says "Photos are not in git" and does not point to 0004. Consistent with 0002 staying Accepted, but misleading when read alone.
2. `shrinkPhotos` processes the photos one at a time. Fine with few photos.
3. Only the e2e files covering the change's scenarios were run. The other e2e files with changed fixtures (`card-index`, `recipe-page`, `ingredient-page`) were not run by the Evaluator.
