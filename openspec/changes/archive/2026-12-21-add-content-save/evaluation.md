## Iteration 1 — 2026-12-21 — PASS

### Alignment
- The proposal, the delta spec `content-add-save`, the design and the tasks agree with each other.
- `content-add-core` ("The core writes nothing") still holds. `save` is a new module outside the core, and the proposal says so.
- No delta requirement duplicates or contradicts a main spec. No ADR is affected (ADR 0002, content as YAML files in git, is respected: files are left uncommitted).
- `docs/content.md` now names `save` as the only writer, and `src/lib/server/add-content/save.ts` carries the same statement in its header.
- `save` writes with `node:fs` and the existing `importContent`, so there is no new runtime dependency.

### Checks run
| Command | Result |
|---|---|
| `npx openspec validate add-content-save --strict` | valid |
| `npm run lint` | 0 errors, 0 warnings |
| `npm run format:check` | all files formatted |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 54 files, 597 tests passed |
| e2e | not run: the change adds no route, script or page |

`git status` is clean. The diff touches only `save.ts`, `save.test.ts`, `docs/content.md` and the change's artifacts.

### Completeness
Tasks: 9/9. Requirements: 8/8, checked by reading `save.ts` against each one.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Single write seam | Recipe with its new ingredient | yes | `save.ts:98-116`, `save.ts:132-141`. `save.test.ts:154` |
| Single write seam | Nothing else written | yes, but the "no git change" half is untested (note 1) | `save.test.ts:178`. `save.ts` has no git code |
| Refusals before writing | Not an ok check | yes | `save.ts:39-47`. `save.test.ts:94-108` |
| Refusals before writing | Pending ingredients | yes | `save.ts:48-52`. `save.test.ts:110` |
| Refusals before writing | Path outside the content folder | yes | `save.ts:30-36`. `save.test.ts:123` |
| Write order and exclusive creation | Order | yes, with one ingredient only (note 1) | `save.ts:98`. `save.test.ts:154` |
| Write order and exclusive creation | Id exists by now | yes | `save.ts:108-111` (flag `wx`). `save.test.ts:191` covers both an ingredient and the recipe |
| Undo on failure | Write fails on the second file | yes | `save.ts:88-96`. `save.test.ts:212` |
| Undo on failure | Folder created by the call | yes | `save.ts:71-77`. `save.test.ts:227` |
| Undo on failure | Undo fails | yes | `save.ts:93-94`. `save.test.ts:241` (read-only folder) |
| Import after writing | Database shows the new content | yes | `save.ts:120`. `save.test.ts:265`, and the counts at `save.test.ts:173` |
| Import failure changes nothing | Import reports errors | yes | `save.ts:125-130`. `save.test.ts:273` |
| Import failure changes nothing | Database write fails | yes | `save.test.ts:289` |
| Import failure changes nothing | Photo error in the inbox | yes | `save.test.ts:305` |
| Photos are returned, not handled | Where to drop the photo | yes | `save.ts:138`. `save.test.ts:322` |
| Expected failures never throw | All failure paths return | yes | `save.test.ts:337-370` covers the steps `check`, `exists`, `write` and `import` |

### Quality
- `save.ts` follows `design.md`: the same signature and `SaveResult`, the same four steps, and `wx` creation.
- Input is validated at runtime, including `isId`.
- The code is short and readable, with no dead code or duplicated logic.
- Tests use temporary content folders and databases, and compare the folder tree and the database rows before and after.
- One path is not exercised: the `catch` around `importContent` (`save.ts:121-124`), which handles a throw. The unmigrated-database test goes through the import's own `database` error instead. See note 2.

### Blocking findings
None.

### Non-blocking notes
1. The scenarios "Order" (two ingredients and a recipe) and "Nothing else written" (no git change) are covered only partly. The order test uses one ingredient. Nothing asserts that git is untouched, though `save.ts` has no git code. A test with two ingredients would close the first gap.
2. `save.ts:121-124` (an import that throws) has no test. `importContent` catches database failures itself (`import.ts:29`), so only an unexpected I/O throw reaches this branch. A `mockImplementationOnce` that rejects would cover it, as the existing undo test already mocks the import.
3. The undo message lists leftover folders as well as files (`save.ts:71-77`, `save.ts:94`). This is harmless and arguably more useful than the spec's "files".

Temporary files: none left
