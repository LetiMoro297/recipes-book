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

## Iteration 2 — 2026-12-29 — FAIL

I found no behaviour bug. The failure is for contradictions between the delta specs and the main specs (findings 1–4, artifact fixes only) and two untested scenarios (finding 5).

### Alignment
The proposal, design, tasks, delta specs and ADR 0012 agree with each other. The delta specs do not update several main requirements that the change contradicts (findings 1–4).

### Checks run
| Command | Result |
|---|---|
| `openspec validate ingredient-delete --strict` | pass |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 99 files, 1111 tests pass |
| `npm run test:e2e -- tests/e2e/delete-ingredient.spec.ts` | 1 pass |
| `tests/e2e/browser/delete-ingredient.spec.ts` | **not run** (no browser starts in the sandbox); read only |

`git status` is clean after the checks.

### Completeness
Tasks: 15/15. Requirements: 26/26.

### Scenarios
Test file abbreviations: **D** = `src/routes/ingredienti/[id]/delete.test.ts`, **P** = `src/routes/ingredienti/[id]/page.test.ts`, **E** = `tests/e2e/delete-ingredient.spec.ts`, **B** = `tests/e2e/browser/delete-ingredient.spec.ts`.

| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Who can delete | Button; posted by a non-owner | yes | `+page.server.ts:11`, `+page.svelte` `isOwner`; P, D:160, E |
| Confirmation | Unused; not confirmed | yes | `ConfirmDelete.svelte`; P, B:48-55 |
| Warning | Two recipes, one with two lines | yes | `catalog.ts:59` (`selectDistinct`); `catalog.test.ts:124`, P |
| Deleting | Unused; used; unknown or deleted; failed write | yes | `save.ts:252`; D:171, 179, 160, 192 |
| Not offered | Not offered; old draft | yes | `choices.ts`; D:203 |
| Missing screen | Red screen | yes | `+page.svelte` `.gone`; P, E, B |
| Missing ingredient in a recipe | One on two lines; two missing | yes | `catalog.ts:163-200`; D:223, `ricette/[id]/page.test.ts` |
| Diet and allergens | Meat and milk; nothing left | yes | `recipe-view.ts:8`; D:239 |
| Triangle | Nothing to show; complete recipe | yes | `ricette/[id]/+page.svelte`, its `page.test.ts` |
| Light red card | Schedario | yes | `app.css` `[data-missing]`; schedario `page.test.ts`, `IndexCard.test.ts`, B |
| Editing | Saved; passed through; added line removed; replaced | yes | `lists.ts`, `wizard.ts`; D:258, 282, 330 |
| Restoring | Alone; in a recipe; from the missing recipe | yes | `check.ts`, `write.ts` `restoreStatements`; D:351, 396, 336 |
| Renamed | Last name; old name; rename to it | yes | `check.ts`; D:411, 434 |
| Restoring twice | In the meantime | yes | `write.ts`; D:448 |
| Old edits | Saved after; restored or added again; kept draft | yes | `save.ts` `saveIngredientEdit`; D:497, 509, 527 |
| activity-log | Ingredient deleted | yes | D:171 |
| browser-tests | Deleted and restored | by reading | B |
| content-add-core | Existing recipe; ingredient and empty id; same id; deleted named again | yes | `check.ts`; `check.test.ts`, D:351 |
| content-add-save | Recipe with new ingredient; alone; same rows; groups unused | yes | `save.ts`; `aggiungi/save.test.ts` |
| content-files | Deleted loaded; wrong value | yes | `validate.ts:101`; `validate.test.ts`, `backup.test.ts` |
| ingredient-card | Card index, recipe page, modified click, server HTML, missing | yes (modified click is manual) | `onclick` skipped for missing lines; existing tests, B |
| ingredient-list | One deleted | yes | `catalog.ts:23`; D:203, E |
| recipe-page | Same ingredient twice; only deleted | yes | `recipe-view.ts`; D:239 |
| recipe-schema | Existing database (version, mark) | yes | `drizzle/0013`; `migrate.test.ts`, `schema.test.ts` |
| recipe-schema | Growing | yes (code, `save.ts:308`) | **no test** |
| recipe-schema | Added again | yes (code) | **no test** |
| yaml-backup | Round trip | yes | `export.ts:111`; `backup.test.ts` |

### Quality
The code follows `design.md` and the conventions. The migration only adds a column, and there is no new dependency. Moving the confirmation into `ConfirmDelete.svelte` removes duplication. I found no dead code or out-of-scope changes.

### Blocking findings
1. **[spec]** `openspec/specs/ingredient-page/spec.md:102`
   - **What happens:** it requires a page for every ingredient, with the name as the only `h1`. A deleted ingredient's page has the `h1` "Ingrediente mancante!" and the name in a `<p>`.
   - **Expected:** a MODIFIED delta for `ingredient-page` that excepts deleted ingredients, with `ingredient-page` listed in the proposal's Modified Capabilities.
2. **[spec]** `openspec/specs/recipe-page/spec.md:62` and `openspec/specs/card-index/spec.md:162`
   - **What happens:** they say "Allergeni" is the union over the recipe's ingredients, and `recipe-page` adds that without allergens the label is not shown. The change excludes deleted ingredients and shows the label with the triangle even with no allergens.
   - **Expected:** MODIFIED deltas for both requirements. `card-index` has no delta at all.
3. **[spec]** `openspec/specs/card-index/spec.md:75` and `:176`
   - **What happens:** they require the tab and card to use the diet colours. A recipe with a missing ingredient is light red instead.
   - **Expected:** MODIFIED deltas with that exception.
4. **[spec]** `openspec/specs/ingredient-list/spec.md:21`
   - **What happens:** it requires listing "every ingredient of the database". The delta *adds* "Deleted ingredients are not listed", so after archiving the two requirements contradict each other.
   - **Expected:** MODIFY the existing requirement instead.
5. **[behaviour]** `openspec/changes/ingredient-delete/specs/recipe-schema/spec.md:10-16`
   - **What happens:** the scenarios "Growing" and "Added again" have no automated test. D:366 checks only the first version of a restored ingredient.
   - **Expected:** one test that adds an ingredient and edits it twice (same series, +1, +2, +3), and one that adds, deletes and adds again (different series).
   - **Reproduce:** `grep -rnE "1_000_000|newVersion|sameSeries" src tests --include=*.test.ts` shows neither case.

### Non-blocking notes
- **Retyping on a kept line:** on an edit's ingredient screen, typing another ingredient, pressing "Avanti", going back and typing "Aglio" again makes a new ingredient that restores it, instead of keeping the deleted one. This matches `design.md` ("only when the line already holds it"). With a single such line, the editor cannot simply undo.
- **Data in the page source:** the red screen shows only the name, but the load data still sends the deleted ingredient's other fields and recipes to the browser.
- **Owner's draft:** no test covers removing it on confirmation (`discardEdit` in `onsubmit`).
- **Browser flow:** it still needs a run in CI or by the human.

Temporary files: none left

## Iteration 3 — 2026-12-29 — PASS

### Alignment
- Proposal, design, tasks, delta specs and ADR 0012 agree.
- Every scenario of the main specs is still present in each MODIFIED block, and no delta contradicts or duplicates an existing requirement.
- One contrived edge is in note 1.

### Checks run
| Command | Result |
|---|---|
| `openspec validate ingredient-delete --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 99 files, 1113 tests passed |
| `npm run test:e2e -- tests/e2e/delete-ingredient.spec.ts` | 1/1 passed |
| `tests/e2e/browser/delete-ingredient.spec.ts` | not run by me (needs a browser); the prompt reports 4/4 from the human's run before iteration 2, test unchanged |

`git status` is clean.

### Completeness
Tasks: 15/15. Requirements: 46/46.

### Scenarios
Abbreviations:
- `DT` = `src/routes/ingredienti/[id]/delete.test.ts`
- `PT` = `src/routes/ingredienti/[id]/page.test.ts`
- `E2E` = `tests/e2e/delete-ingredient.spec.ts`
- `BT` = `tests/e2e/browser/delete-ingredient.spec.ts`
- `save`, `check`, `write` = `src/lib/server/add-content/save.ts`, `add-content/check.ts`, `content/write.ts`

| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Who can delete | Button; posted by non-owner | yes | `ingredienti/[id]/+page.server.ts:11`, `+page.svelte:100`; PT:201, E2E:26-28 |
| Confirmation | Unused; not confirmed | yes | `ConfirmDelete.svelte`; PT:201, BT:48-55 |
| Warning | Two recipes, one with two lines | yes | `selectDistinct` in `getIngredient`; PT:212 |
| Deleting | Unused; used; unknown or deleted; failed write | yes | `save:252`; DT:160, 171, 179, 192 |
| Not offered | Not offered; earlier draft | yes | `choices.ts:32`, `stored.ts:130`; DT:203, E2E:35 |
| Red screen | Red screen | yes | `+page.svelte:31,115`; PT:222, BT:64-68 |
| Recipe warning | One on two lines; two missing | yes | `catalog.ts:169-195`, `ricette/[id]/+page.svelte:99`; DT:223 |
| Diet and allergens | Meat and milk; nothing left | yes | `catalog.ts:169`, `recipe-view.ts:9`; DT:239 |
| Triangle | Nothing to show; complete recipe | yes | `ricette/[id]/+page.svelte:143`; `ricette/[id]/page.test.ts:91` |
| Light red card | Schedario | yes | `app.css:107`, `IndexCard.svelte:21`; `schedario/page.test.ts:60`, `app.css.test.ts:27` |
| Editing | Other changes; passed through; added line removed; replaced | yes | `lists.ts:116,191`; DT:258, 282, 330 |
| Restoring | Alone; new in recipe; from the missing recipe | yes | `check:121`, `write:67`; DT:336, 351, 396 |
| Renamed | Last name; old name; rename to it | yes | `check:117-123`; DT:411, 434 |
| Restoring twice | Restored in the meantime | yes | `write:78`; DT:448 |
| Old edits | After deletion; restored or added again; kept draft | yes | `save:338,353`, `wizard-state.svelte.ts:160`; DT:524, 536, 543, 554 |
| activity-log | Ingredient deleted | yes | `save:252`; E2E:39-41 |
| browser-tests | Deleted and restored | yes (human run) | BT:22 |
| card-index | Diet colour, card parts, allergens, missing without allergens, warning, contrast | yes | `IndexCard.svelte:67`; `IndexCard.test.ts:40`, `app.css.test.ts:27` |
| content-add-core | Choices; deleted name reused; renamed-name clash | yes | `choices.ts`, `check:117`; DT:203, 351, 434 |
| content-add-save | New rows; conflict; photos on restore | yes | `save:243-286`; DT:396, 448, 478 |
| content-files | Loaded; wrong value | yes | `validate.ts:102`; `validate.test.ts:731`, `backup.test.ts:179` |
| ingredient-card | Missing ingredient | yes | `IndexCard.svelte`, `ricette/[id]/+page.svelte`; BT:64-76 |
| ingredient-edit | Deleted or added again gives 404 | yes | `save:338`; DT:524-553 |
| ingredient-list | One deleted | yes | `catalog.ts:29`; DT:203, E2E:33 |
| ingredient-page, photo-frame | Deleted screen, no frame | yes | `+page.svelte:31`; PT:222 |
| recipe-page | Order; allergens; incomplete warning; diet | yes | `ricette/[id]/page.test.ts:91`; DT:239 |
| recipe-schema | Version series; `deleted` column | yes | migration `0013`; DT:494, 507, `migrate.test.ts:145`, `schema.test.ts:547` |
| site-add-wizard | Old name of a kept ingredient | yes | `lists.ts:191`; DT:310 |
| yaml-backup | Round trip | yes | `export.ts:111`; `backup.test.ts:179` |

### Quality
- The code follows `design.md` and the conventions.
- Moving the confirmation into `ConfirmDelete.svelte` removes duplication.
- There are no new dependencies, and the migration only adds a column.
- `docs/content.md`, `docs/manual-steps.md` and the ingredient template are updated.

### Blocking findings
None.

### Non-blocking notes
1. **[spec] A double rename can block restoring from a recipe.** Ingredient A (id `pomodorino`) is renamed "Ciliegino". Ingredient B (id `pomodoro`) is then renamed "Pomodorino" and deleted. On a recipe line, typing "Pomodorino" resolves to A by its id (`lists.ts:203`), so B can only be restored by adding it alone. This follows "A name whose id is one of them SHALL give its id", but not "as a new ingredient of a recipe, SHALL restore it". I found this by reading the code, not by running it.
2. **Retyping a kept line asks for a restore.** In an edit, if a kept line is changed to another ingredient and then back, the deleted name counts as a new ingredient. This matches `design.md`, but only «Annulla» returns the line to "missing".
3. **Hard-coded colour.** `MissingMark.svelte` sets the triangle fill to `#f5c542` instead of using a token in `app.css`.

Temporary files: none left
