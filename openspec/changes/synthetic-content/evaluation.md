## Iteration 1 — 2026-12-24 — FAIL

### Alignment
- Proposal, design, tasks and delta specs agree with each other and with ADR 0008.
- ADR 0008 supersedes 0005, but one main-spec line edited by this change still cites 0005 (finding 2).
- `openspec validate` passes. No delta contradicts or duplicates an existing requirement.

### Checks run
| Command | Result |
|---|---|
| `npx openspec validate synthetic-content --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 858/858 pass |
| `npm run test:e2e -- e2e/dev.spec.ts` | 3/3 pass |
| `npm run test:e2e -- e2e/site.spec.ts` | 7/7 pass |
| `npm run test:e2e -- e2e/bundle.spec.ts` | 3/3 pass |
| `npm run test:e2e -- e2e/server.spec.ts` | 9/9 pass (the sandbox network denial is expected) |
| `npx prettier --file-info` on a path in each of the three folders | `src/lib/server/content/` is checked; `content/` and the fixtures are ignored |
| `git status --short` | clean |

### Completeness
Tasks: 12/12. Requirements: 20/20 added or modified requirements implemented, and the 2 removals done.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Synthetic data | Loads whole; Invalid data fails | yes | `fixtures.test.ts:24` |
| Synthetic data | Recipes / Ingredients cover the features; Lists | yes | `tests/fixtures/content/`; `fixtures.test.ts:68`, `:93`, `:107` |
| Templates | Every field; Not content; Templates import | yes | `templates.test.ts` |
| Content folder layout | Layout in the repository | yes | `project.test.ts:41` |
| Content folders and files | Not checked as code; Code folders checked | yes | `.prettierignore:16-17`; `project.test.ts` (ignore-list test) |
| Unit plurals | Unit with a plural; Starter plurals | yes | `validate.test.ts`, `fixtures.test.ts:107` |
| Content paths | Custom paths; Default photos folder | yes | `paths.ts:1-2`; `command.test.ts`, `paths.test.ts:18` |
| Final photos in git | Recipe with a photo; In git; Final form | yes | `project.test.ts:31`, `fixtures.test.ts:48` |
| Import command | Success; Failure | yes | `command.test.ts` |
| Group checks, Index title part, Loaded only once, First load holds the content | all | yes | `validate.test.ts`, `import.test.ts`, `command.test.ts`, `fixtures.test.ts:24` |
| The deploy loads no content | New database; Database with content | yes | `scripts/update-online-db.ts`; `update-online-db.test.ts:25`, `:34`, `:47` |
| Online database migrations (unchanged) | Failing migration | yes | `migrate.test.ts:138` |
| Steps for the human | Complete list | text yes, **test incomplete** | `docs/manual-steps.md:215`; `src/deploy.test.ts:141` (finding 1) |
| Production build | Build and start; Same pages; Unknown route; Nothing published | yes | `server.spec.ts:51`, `site.spec.ts:113`, existing tests |
| Local run | Address; Removed commands | yes | `server.spec.ts:39`; `project.test.ts` |
| CI documented | README states; First PR step; AGENTS.md accurate | yes | `docs/conventions.md`, `docs/manual-steps.md` "CI (first PR)"; `AGENTS.md` unchanged |
| Photo route paths, No public photo files | all | yes | `site.spec.ts`, `dev.spec.ts:23`, `bundle.spec.ts:35` |
| Exported content | Every field; Same content | yes | `backup.test.ts` |

### Quality
The code follows `design.md`: only the two defaults change, the deploy only migrates, `update.ts` is gone and there is no new dependency. The reformatting under `src/lib/server/content/` is the planned Prettier fallout. I found no dead code and no out-of-scope change.

### Blocking findings
1. [behaviour] `src/deploy.test.ts:146-158`: the modified scenario "Complete list" adds a required item, "that a new database starts with no courses, units, categories or tools". The test's `items` list does not check it, so deleting that sentence from `docs/manual-steps.md` step 8 would leave every test green. Expected: an entry for it, in order after the merge-and-log item. To reproduce, read the `items` array: nothing matches "courses", "units", "categories" or "tools".
2. [spec] `openspec/specs/content-files/spec.md:7`: the Purpose rewritten by task 5.3 says "(ADR 0008)" and then "the database is the source of truth (ADR 0005)". ADR 0005 is now "Superseded by 0008" (`docs/adr/0005-database-as-single-source-of-truth.md:3`). Expected: cite ADR 0008, as `docs/content.md:4` now does. To reproduce: `grep -rn "0005" openspec/specs docs`.

### Non-blocking notes
- **Old wording in unmodified requirements:**
  - `content-files` "Templates import as they are" (line 107) still says "ids of the starter lists", which are no longer in the repository. The ids are spelled out, so it can still be judged.
  - "Photo column" (line 210) and several `content-import` scenarios use `content/...` paths. These read as generic content-folder paths, as in the test projects.
- **Overlap with the real lists:** the entries in the fixtures' `courses.yaml` and `units.yaml` are identical to lines of the removed real files, as are three of the four tools. The spec says none of it is taken from the real lists. These are generic words and the required ids force part of the overlap, so I did not treat it as a violation.
- **Roadmap:** `docs/roadmap.md:12` still lists `synthetic-content`; remove it if that is normally done at integration.

Temporary files: none left
