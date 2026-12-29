## Iteration 1 — 2026-12-29 — FAIL

### Alignment
Proposal, delta specs, design, tasks, ADR 0012 and the main specs agree. I found no contradiction or duplicate requirement.

### Checks run
| Command | Result |
|---|---|
| `openspec validate ingredient-delete --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 99 files, 1110 tests passed |
| `npm run test:e2e -- tests/e2e/delete-ingredient.spec.ts` | 1 passed |
| `tests/e2e/browser/delete-ingredient.spec.ts` | **not run** (browsers do not start in the agent sandbox); only read, and covered by lint and types |

`git status` is clean.

### Completeness
Tasks: 15/15. Requirements: 25/26 ("Editing a recipe with a missing ingredient" fails in one case, finding 1).

### Scenarios
In the table, **D** = `src/routes/ingredienti/[id]/delete.test.ts`, **E** = `tests/e2e/delete-ingredient.spec.ts`, **B** = `tests/e2e/browser/delete-ingredient.spec.ts` (not run).

| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Who can delete | Button; not the owner | yes | `ingredienti/[id]/+page.server.ts`, `+page.svelte`; `page.test.ts`, D:160, E |
| Confirmation | Unused; not confirmed | yes | `ConfirmDelete.svelte`; `page.test.ts`, B (focus, Annulla) |
| Warning | Two recipes | yes | `catalog.ts` `selectDistinct`, `labels.ts`; `page.test.ts` |
| Deleting | Unused; used; unknown or deleted; failed write | yes | `save.ts` `deleteIngredient`; D:160–201 |
| Not offered | Not offered; old draft | yes | `choices.ts`; D:203 |
| Missing screen | Red screen | yes | `ingredienti/[id]/+page.svelte:32`; `page.test.ts`, B |
| Recipe with missing | One; two | yes | `catalog.ts` `assembleRecipes`; D:223, recipe `page.test.ts` |
| Diet and allergens | Meat and milk; nothing left | yes | `recipe-view.ts`, `catalog.ts`; D:239 |
| Triangle | Nothing to show; complete | yes | `MissingMark.svelte`; recipe `page.test.ts` |
| Light red | Schedario | yes | `app.css`, `schedario/+page.svelte:128`; schedario `page.test.ts`, `app.css.test.ts`, B |
| Editing | Saved; passed through; added removed; replaced | yes | `lists.ts`, `wizard.ts`; D:258–314. The requirement itself fails in finding 1 |
| Restoring | Alone; in a recipe; from its recipe | yes | `check.ts`, `write.ts` `restoreStatements`; D:316, 331, 376 |
| Renamed | Last name; old name; rename to it | yes | `check.ts`; D:391–426 |
| Restoring twice | Meantime | yes | `write.ts`; D:428 |
| Old edits | After deletion; restored or re-added; kept draft | yes | `saveIngredientEdit`, `version.ts`; D:470–523 |
| Log | Ingredient deleted | yes | `save.ts`; D:171, E |
| Browser flow | Deleted and restored | not verified | B (not run) |
| Existing ids | Four scenarios | yes | `check.ts`; existing tests, D:331 |
| Addition saved | Four scenarios | yes | `save.ts`; `aggiungi/save.test.ts` |
| Ingredient file field | Loaded; wrong value | yes | `validate.ts`; `validate.test.ts:731`, `backup.test.ts:179` |
| Card opening | Missing ingredient, from a recipe page | yes, **no test** | `ricette/[id]/+page.svelte:228`; finding 2 |
| Not listed | One deleted | yes | `catalog.ts`; D:203, E |
| Diet derivation | Two lines; only deleted | yes | `recipe-view.ts`; D:239 |
| Version | Existing database; growing; added again | yes | `save.ts`; `migrate.test.ts:145`, `save-ingredient.test.ts:101`, D:489 |
| Deleted mark | Existing database | yes | `drizzle/0013`; `migrate.test.ts:145` |
| Backup | Round trip | yes | `export.ts`; `backup.test.ts:179` |

### Quality
The code follows `design.md` and the conventions. The migration is a single `ADD`, there are no new dependencies, and moving the confirmation into `ConfirmDelete.svelte` removes duplication. I found no dead code or changes outside the scope.

### Blocking findings

1. **[behaviour]** `src/lib/add-content/lists.ts:216` and `wizard.ts:160`: typing a renamed ingredient's old name on another line takes over the kept line.
   - **Setup:** `zenzero` was renamed "Pomodorino", is used by `pasta`, and was then deleted. In the edit of `pasta`, add a line, type "Zenzero" and press "Avanti".
   - **What happens:** the new name is registered under the id `zenzero`, which the kept line also has. Both lines then read "Zenzero" and are marked new, and the kept line loses its triangle. On save, the refusal `L'id "zenzero" esiste già` points at **line 1** (`check.ts:133` takes the first line with that id), not at the line just typed.
   - **Expected:** the kept line stays "Pomodorino" with its triangle, and the error is on the added line. The spec says the edit "SHALL keep the line with its name, marked with the triangle".
   - **Reproduced:** I ran `submit`, `entryRows` and `checkAddition` with `kept: [{id:'zenzero', name:'Pomodorino'}]`. Output:
     ```
     rows:   Zenzero (new), Olio, Zenzero (new)
     errors: [{field:'ingredients', entry:{number:1}, message:'L\'id "zenzero" esiste già: …'}]
     ```

2. **[behaviour]** `src/routes/ricette/[id]/+page.svelte:228`: the scenario "Missing ingredient" of `ingredient-card` has no automated test.
   - **What happens:** the scenario clicks the deleted name on a **recipe page** at 1280 px. B clicks it only on the schedario card (B:64–71), which goes through `IndexCard.svelte:36`. The server-rendered unit tests cannot exercise `onclick`, so removing the `line.missing` guard would fail no test.
   - **Expected:** a browser test that clicks the name on `/ricette/<id>`, reaches "Ingrediente mancante!" and finds no card.

### Non-blocking notes
- B has not been run anywhere in this evaluation. It needs a run by the human or CI, including its expected count of three triangles and the red border colour.
- No single test follows an ingredient added from the site through two edits (series + 1, + 2, + 3). The parts are tested separately.
- The red screen, light red and triangles still need the check by eye (`docs/manual-steps.md`, step 13). Include the header links on the red background.

Temporary files: none left
