## Iteration 1 — 2026-12-21 — PASS

### Alignment
- The proposal, the delta spec `content-add-core`, `design.md` and `tasks.md` agree with each other.
- The change adds a new capability and modifies no existing requirement, so nothing in `openspec/specs/` or the accepted ADRs is contradicted or duplicated.
- The code follows the design's module layout and conventions. Browser-safe modules are in `src/lib/add-content/` and import nothing from `server/` or `node:`. The server modules are in `src/lib/server/add-content/`.
- `yaml` is already a runtime dependency, so no new one was added. No file under `src/lib/server/content/` changed.

### Checks run
| Command | Result |
|---|---|
| `npx openspec validate add-content-core --strict` | valid |
| `npx openspec validate --all --strict` | 25/25 passed |
| `npm run lint` | 0 errors |
| `npm run format:check` | clean |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 53 files, 575 tests passed |
| e2e | not run: the change has no route, script or UI, so no e2e scenario covers it |
| manual probes with `node --experimental-strip-types` (scratch script deleted) | see Quality |
| `git status` | clean |

### Completeness
Tasks: 14/14. Requirements: 11/11.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Draft model | Empty drafts | yes | `draft.ts:47-55`, `draft.test.ts` |
| Draft model | No id and no photo field | yes | `draft.ts:16-45`, `draft.test.ts` |
| Id from the name | Examples | yes | `id.ts:2-8`, `id.test.ts` |
| Id from the name | Draft id | yes | `draft.ts:60-61`, `draft.test.ts` |
| Field catalogue | Every file field is in the catalogue | yes | `fields.ts:38-171`, `fields.test.ts` |
| Field catalogue | Questions are complete | yes | `fields.ts`, `fields.test.ts` |
| Field catalogue | Fixed options | yes | `fields.ts:141-169`, `fields.test.ts` |
| Answers and light checks | Numbers | yes | `fields.ts:183-201`, `fields.test.ts` |
| Answers and light checks | Required and optional | yes | `fields.ts:186,207-209`, `fields.test.ts` |
| Answers and light checks | Same verdict as the import | yes | `fields.ts:207-225`, `fields.test.ts` (compared with `validate` on boundary values) |
| Choices from the database | Read from the database | yes | `server/add-content/choices.ts:8-25`, `choices.test.ts` (missing content folder) |
| Choices from the database | Options of a field | yes | `add-content/choices.ts:17-25`, `choices.test.ts` |
| New ingredients of a recipe | Pending after the recipe | yes | `draft.ts:71-85`, `draft.test.ts` |
| New ingredients of a recipe | Created one at a time | yes | `draft.ts:76`, `draft.test.ts` |
| New ingredients of a recipe | Name of an existing ingredient | yes | `draft.ts:64-79`, `draft.test.ts` |
| New ingredients of a recipe | Unused or unregistered | yes | `draft.ts:79`, `draft.test.ts` |
| Recipe YAML | Exact text | yes | `serialize.ts:19-47`, `serialize.test.ts:41` |
| Recipe YAML | Awkward texts | yes | `serialize.test.ts:62` |
| Recipe YAML | Groups | yes | `serialize.ts:38,41`, `serialize.test.ts:92` |
| Recipe YAML | Group missing when grouped | yes | `serialize.test.ts:108` |
| Recipe YAML | Optional values | yes | `serialize.test.ts:120` |
| Ingredient YAML | Exact text | yes | `serialize.ts:50-63`, `serialize.test.ts:128` |
| Check with the import rules | Valid recipe | yes | `check.ts:35-113`, `check.test.ts:62` |
| Check with the import rules | Same errors as the import | yes | `check.ts:99-110`, `check.test.ts:79` |
| Check with the import rules | Name already used | yes | `check.test.ts:98` |
| Check with the import rules | Broken existing content | yes | `check.ts:98,111`, `check.test.ts:124` |
| Recipe and new ingredients together | Recipe with its new ingredients | yes | `check.ts:40-49`, `check.test.ts:150` |
| Recipe and new ingredients together | Recipe first | yes | `check.ts:76-88`, `check.test.ts:163` |
| Recipe and new ingredients together | Unknown ingredient | yes | `check.test.ts:170` |
| Recipe and new ingredients together | Invalid new ingredient | yes | `check.test.ts:184` |
| Existing ids are never overwritten | Existing recipe | yes | `check.ts:62-63`, `check.test.ts:197` |
| Existing ids are never overwritten | Existing ingredient and empty id | yes | `check.ts:56-61`, `check.test.ts:210` |
| Existing content read | Photos are not the core's business | yes | `existing.ts:7-9`, `existing.test.ts:6`, `check.test.ts:140` |
| The core writes nothing | Content folder unchanged | yes | `check.test.ts:246` (the same file also has an import round-trip test at line 261) |

### Quality
- The code is small and idiomatic. It reuses `validate`, `readContent`, `byName`, `labels.ts` and `content-codes.ts`. I found no dead code and no duplicated rule.
- Manual probes, all as designed:
  - `parseAnswer` rejects `3.0` and `1e2` for an integer.
  - `parseAnswer` accepts `5` for difficulty and rejects `6`.
  - The serializer writes multi-line texts as block scalars.
  - The serializer quotes `"null"`.
  - A step with a group is written as `group`/`text` only when the steps are grouped.
- The commit history is clean and the docs bullet is short.

### Blocking findings
None.

### Non-blocking notes
1. `fields.ts:207` — `checkAnswer(f, value, options = f.options)` takes the options as its third parameter. `design.md` lists `checkAnswer(field, value, draft?)`. The code is more useful this way, since it lets a field with a source be checked against its choices. Update the design line at the next opportunity.
2. `fields.ts:208` — `checkAnswer` treats only `undefined`, `''` and an empty array as blank, so a value of `'   '` for a required text passes. `parseAnswer` trims first, so the front ends are covered. The import still catches the blank at serialization, because `clean` drops it. If a front end ever calls `checkAnswer` directly, trimming there would be safer.
3. `serialize.ts:34` — a quantity that is a floating-point artifact (for example `0.1 + 0.2`) is written as `0.30000000000000004`. `parseAnswer` never produces such a value, so this is theoretical.
4. The design's accepted risks hold: the placeholder file hides problems of a pending ingredient until its own draft is checked, and the import's messages stay in English. Both still need the human's confirmation, as `design.md` says.

Temporary files: none left
