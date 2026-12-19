# Evaluation: recipe-groups

## Iteration 1 — 2026-12-20 — PASS

### Alignment
The proposal, design, tasks and the four delta specs agree with each other. The `content-files` split ("Recipe file", "Templates" → new "Recipe optional fields", "Recipe ingredient lines", "Recipe steps", "Templates import as they are") restates the old rules without losing any. No delta spec contradicts or duplicates a main-spec requirement or an ADR. Scope exclusions (index card, shopping list) are respected.

### Checks run
| Command | Result |
|---|---|
| `openspec validate recipe-groups --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 429 passed. 7 failed, all in `src/pr-template.test.ts`: the known base issue, not this change |
| `npm run content:import` | pass (1 recipe, 3 ingredients) |
| `npx drizzle-kit generate` | "No schema changes" |
| `npm run test:e2e -- e2e/recipe-page.spec.ts` | 15 passed |
| `git status --short` | clean |

### Completeness
Tasks: 15/15, all done. Requirements: 9/9 implemented: content-files 5 (2 modified, 3 added), content-import 1, recipe-schema 1, recipe-page 2. "Templates import as they are" is counted under content-files.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Group column | line and step with a group, no group, empty group, mixed rows | ✓ | `schema.ts` `groupCheck`, 0004/0005 SQL; 4 new tests in `schema.test.ts` |
| Group column | Migrated database | ✓ | `migrate.test.ts` "adds group_name to a database holding lines and steps…" |
| Group column | Schema and migration agree | ✓ | `drizzle-kit generate`: no changes |
| Recipe ingredient lines / Recipe steps / Recipe groups | all | ✓ | `validate.ts` `recipe()`, `write.ts`; `validate.test.ts` and `write.test.ts` (grouped, trimmed, case-sensitive, one side only, different names) |
| Recipe optional fields | Optional fields kept | ✓ | existing validate tests |
| Group checks | ungrouped line, plain step, missing field, empty group, unknown field | ✓ | `validate.ts` (new all-or-none checks after the lines and steps are read); 5 new `validate.test.ts` tests |
| Group checks | Unquoted colon in a plain step | ✓ | the `grouped()` predicate sends a mapping without `group`/`text` to `text()`; existing test still passes |
| Group checks | Existing content imports | ✓ | `content:import` passes |
| Templates | Every field is explained, Grouped example imports | ✓ | `recipe.yaml`; `templates.test.ts` |
| Steps | Steps in order, Group shown when it changes, Numbering continues, Group names are text | ✓ | `+page.svelte` uses `groupRuns` and `start={run.start + 1}`; `page.test.ts` (including `<strong>&lt;b>Cottura…`); e2e |
| Ingredient groups | Subheadings, Group back after another, Same ingredient in two groups, No groups, Group names are text | ✓ | `page.test.ts:229`, `:320-325`; e2e |
| Ingredient groups | Groups look (manual) | not run | manual step documented in `README.md`; not run by me |

### Quality
The code follows `design.md` closely:
- The read model is flat and `groupRuns` is the single helper for both lists.
- The two migrations were generated and left unedited, in the order design.md explains.
- No new dependencies, no dead code.
- The diff stays inside the scope listed in the proposal's Impact.

### Blocking findings
None.

### Non-blocking notes
1. `+page.svelte`: the ingredient `h3.group` and the step `p.group` share one `.group` style. This fits the design, and how it looks is checked only by the manual step.
2. A grouped recipe renders one `<ul class="ingredients">` per run. Any style or test that assumes a single `.ingredients` list is still fine today, but `shopping-list` should keep this in mind.
