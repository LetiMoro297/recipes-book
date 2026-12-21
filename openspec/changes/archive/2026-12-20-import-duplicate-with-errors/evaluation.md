## Iteration 1 — 2026-12-20 — PASS

### Alignment
The proposal, delta spec, design and tasks agree with each other. The MODIFIED "Uniqueness checks" requirement carries over the whole main-spec requirement and its scenarios (Duplicates and Same recipe title), and adds the new sentence and three scenarios. It doesn't contradict any ADR or any other main spec. It touches only `content-import`, as the proposal says.

### Checks run
| Command | Result |
|---|---|
| `openspec validate import-duplicate-with-errors --strict` | valid |
| `npm run lint` | no errors |
| `npm run format:check` | all files formatted |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 45 files, 498 tests passed |
| `npm run content:import` | OK: 3 recipes, 16 ingredients |
| e2e | not run. No e2e file covers the uniqueness scenarios (grep for the message finds only `validate.ts` and `validate.test.ts`). |

`git status` is clean.

### Completeness
Tasks: 2/2. Requirements: 1/1 (modified).

### Scenarios
| Requirement | Scenario | Satisfied | Evidence |
|---|---|---|---|
| Uniqueness checks | Duplicates | yes | The existing test at `validate.test.ts:~575` still passes. `validate.ts:249-260` is unchanged in behaviour for valid files. |
| Uniqueness checks | Duplicate name, second file has another error | yes | Test "…even when that file has another error". Both errors are on `bbb.yaml`: line 1 names `aaa.yaml`, line 3 is the `cost` error. |
| Uniqueness checks | Duplicate name, first file has another error | yes | Test "…when the first file has another error". The `cost` error is on `aaa.yaml` and the duplicate error is on `bbb.yaml`, naming `aaa.yaml`. |
| Uniqueness checks | Invalid name is not compared | yes | Test "does not compare an invalid name". Each file reports only `not empty`. `text()` returns `undefined` for an empty name (`reader.ts:59`), so no name is handed back. |
| Uniqueness checks | Same recipe title | yes | Unchanged. Recipes are not compared. |

### Quality
- **Design:** `ingredient()` (`validate.ts:68-102`) now returns `{ name, value }`. The name is set when it is valid, and the value only when the file has no error. This is what `design.md` describes.
- **Duplicate check:** it runs on the name, and the ingredient is added to the content only when it has a `value` (`validate.ts:249-261`). Invalid files therefore never reach the database. Order and message are unchanged.
- **Unparseable files:** a YAML parse failure or missing fields return `{}`, so such files are skipped without errors.
- **Scope:** the change stays within the proposal's scope. There are no new dependencies, no dead code, and docs and specs are consistent.

### Blocking findings
None.

### Non-blocking notes
- The main spec `openspec/specs/content-import/spec.md` isn't updated yet. That is expected, because the archive step syncs it.
- The tests don't cover a duplicate where both files have other errors. The code handles it, since the name is compared independently of the value, but adding that test is optional.
