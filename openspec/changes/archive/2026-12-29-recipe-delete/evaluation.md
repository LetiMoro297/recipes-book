## Iteration 1 — 2026-12-29 — FAIL

One blocking finding: no automated test checks that confirming a deletion removes the unsaved draft. The code itself looks correct.

### Alignment
Proposal, delta specs, design, tasks and ADR 0010 agree. I found no contradiction with or duplication of the main specs.

### Checks run
| Command | Result |
|---|---|
| `openspec validate recipe-delete --strict` | pass |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | pass, 0 errors, 0 warnings |
| `npm run test:unit` | pass, 1000/1000 |
| `npm run test:e2e -- tests/e2e/delete-recipe.spec.ts` | pass, 1/1 |
| `tests/e2e/browser/delete-recipe.spec.ts` | not run (no browser in the agent sandbox); read, and covered by lint, formatting and types |
| `git status --short` | clean |

### Completeness
Tasks: 8/8. Requirements: 7/7 implemented.

I did not run `db:generate`, as it could write files. The diff only extends a TypeScript enum, which `design.md` says has no database check.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Who can delete | Button | yes | `+page.svelte:251`; `page.test.ts:99`, `tests/e2e/delete-recipe.spec.ts:24` |
| | Posted without being the owner | yes | `+page.server.ts:11`; `delete.test.ts` "refuses who is not the owner", e2e |
| Confirmation | Asked first | yes, by reading | `+page.svelte:253-269`; `page.test.ts:99`, browser spec |
| | Not confirmed | yes, by reading | `+page.svelte:266`; browser spec |
| Deleting a recipe | Deleted | yes | `save.ts:189`; `delete.test.ts` "removes its rows only" |
| | Gone everywhere | yes | e2e |
| | Unknown or already deleted | yes | `save.ts:204`; `delete.test.ts` |
| | Failed write | yes | `save.ts:204`; `delete.test.ts` "throws, keeping the recipe" |
| | Same title again | yes | `delete.test.ts` "frees the id" |
| Edits of a deleted recipe | Saved after the deletion | yes | `save.ts:163`; `delete.test.ts` |
| | Deleted during the save | yes | `save.ts:179`; `delete.test.ts` "overtakes" |
| Unsaved changes | Own draft dropped | in code; **wiring untested** | `+page.svelte:259`; only `draft-store.test.ts:149` |
| Deleted recipes are recorded | Recipe deleted | yes | `save.ts:194`; `delete.test.ts` |
| | Nothing recorded | yes | `delete.test.ts` |
| Delete a recipe flow | Confirmed after a cancel | yes, by reading | browser spec, not run |

### Quality
The code follows `design.md` and the conventions. There are no new dependencies and no changes outside the scope, and `docs/content.md` is updated.

### Blocking findings
1. **[behaviour]** `src/routes/ricette/[id]/+page.svelte:259`: the scenario "Own draft dropped" has no automated test of its behaviour.
   - **What happens:** `draft-store.test.ts:149` calls `discardEdit` directly. `page.test.ts` renders on the server, so it never runs `onsubmit`. Neither deletion e2e file touches `localStorage`. Removing the `onsubmit` handler, or passing it the wrong id, would leave these tests passing.
   - **Expected:** a test that confirms a deletion with two slots stored, then finds the deleted recipe's slot gone and the other still there. `tests/e2e/browser/delete-recipe.spec.ts` is the natural place.
   - **How to reproduce:** `grep -rn "discardEdit\|localStorage" src/routes/ricette tests/e2e/delete-recipe.spec.ts tests/e2e/browser/delete-recipe.spec.ts`. No test among those files should match. I established this by reading, not by changing the code.

### Non-blocking notes
- **Focus after client-side navigation** (`+page.svelte:266`):
  - SvelteKit's `reset_focus` (`node_modules/@sveltejs/kit/src/runtime/client/focus.js:44`) looks for any `[autofocus]` element, including this hidden one.
  - So when the owner navigates to a recipe page, `focus()` on the hidden button should do nothing, and the usual focus and selection reset is skipped.
  - I inferred this from the source and could not check it in a browser. It is worth a manual check with the keyboard.
- **Long comment lines:** the edited comments at `save.ts:67` and `schema.ts:271` are longer than the lines around them and could be re-wrapped.

Temporary files: none left
## Iteration 2 — 2026-12-29 — FAIL

### Alignment
- The proposal, delta specs, design, tasks and ADR 0010 agree, except for one case (finding 1).
- I saw no delta requirement that contradicts or duplicates a main one. I searched the related main specs by keyword rather than reading them all in full.

### Checks run
| Command | Result |
|---|---|
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | pass, 0 errors and 0 warnings |
| `npm run test:unit` (first run) | 1 failed, 999 passed (`src/githooks.test.ts:47`) |
| `npm run test:unit -- src/githooks.test.ts` | pass, 6/6 |
| `npm run test:unit` (second run) | pass, 1000/1000 |
| `npx openspec validate recipe-delete --strict` | valid |
| `npm run test:e2e -- tests/e2e/delete-recipe.spec.ts` | pass, 1/1 |
| `tests/e2e/browser/delete-recipe.spec.ts` | **not run** (no browser starts in the sandbox); checked by reading it, plus lint, format and types |

### Completeness
Tasks: 8/8. Requirements: 5 of 6 fully met. "Edits of a deleted recipe" fails in one case. The `browser-tests` flow is written but was not run.

I did not rerun `npm run db:generate` (task 1.1), because it can write files. The schema diff changes only the TypeScript enum and a comment.

### Scenarios
Paths: `delete.test.ts` and `page.test.ts` are in `src/routes/ricette/[id]/`.

| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Who can delete | Button | yes | `+page.svelte:257`; `page.test.ts:99`, e2e `:28-29` |
| Who can delete | Posted without being the owner | yes | `+page.server.ts:11`; `delete.test.ts` "refuses who is not the owner", e2e `:30` |
| Confirmation | Asked first | yes | `+page.svelte:258-288`; `page.test.ts:99`, browser `:24-26` (not run) |
| Confirmation | Not confirmed | yes, by reading | `popovertargetaction="hide"`; browser `:27-30` (not run) |
| Deleting | Deleted | yes | `save.ts:189-202`; `delete.test.ts` "removes its rows only", e2e `:33-35` |
| Deleting | Gone everywhere | yes | e2e `:36-44` |
| Deleting | Unknown or already deleted | yes | `save.ts:203-205`; `delete.test.ts`, e2e `:45` |
| Deleting | Failed write | yes | `save.ts:204`; `delete.test.ts` "throws, keeping the recipe" |
| Deleting | Same title again | yes | `delete.test.ts` "frees the id" |
| Edits of deleted | Saved after the deletion | yes (not when the id is reused, finding 1) | `save.ts:163`; `delete.test.ts` |
| Edits of deleted | Deleted during the save | yes | `save.ts:179`; `delete.test.ts` |
| Unsaved changes | Own draft dropped | yes | `+page.svelte:274`, `draft-store.ts:127`; `draft-store.test.ts:149`, browser `:35` (not run) |
| Activity log | Recipe deleted | yes | `save.ts:194-199`; `delete.test.ts` |
| Activity log | Nothing recorded | yes | `delete.test.ts` |
| Browser flow | Confirmed after a cancel | written, not run | browser `:4-37` |

### Quality
The code follows `design.md` and the conventions. I found no dead code, no duplication, no new dependency and no changes outside the scope.

### Blocking findings
1. **[behaviour] [spec]** `src/lib/server/add-content/save.ts:162-175`: an edit of a deleted recipe can overwrite a different, newer recipe.
   - **What happens:** `torta` is deleted and a new "Torta" is added, which takes the same id at version 1. An edit of the old `torta`, opened before the deletion, is then saved. It returns `{ ok: true }` and replaces the new recipe's content.
   - **What is expected:** the requirement "Edits of a deleted recipe" says that saving an edit of a recipe deleted in the meantime answers 404 and writes nothing.
   - **Reproduced** with a temporary script on a throw-away database:
     1. `deleteRecipe(db, 1, 'torta')`
     2. `saveAddition` of "Torta" with description `NEW RECIPE`
     3. `saveRecipeEdit(db, 1, 'torta', oldForm)`, where `oldForm` has version 1 and description `OLD EDIT`

     The result was `{ ok: true }`, and the stored row was `{ id: 'torta', description: 'OLD EDIT', version: 2 }`.
   - **About the accepted risk:** `design.md` accepts that another browser's stored slot may be *shown* on a later recipe with the same title. It does not say that saving it, or saving a tab left open, overwrites that recipe. The requirement makes no exception.
   - **Decision needed:** either the save tells the two recipes apart, or the spec and the design accept the overwrite explicitly. Accepting it is a decision for the Orchestrator or the human.

### Non-blocking notes
- **One unit test failed once:** the commitlint test at `src/githooks.test.ts:47` failed in the first full run, then passed alone and in a second full run. I did not capture the error message; a timeout under load is my guess. This change does not touch that test.
- **Untested behaviour:** no automated test covers closing with Esc or an outside click, or submitting without JavaScript in a browser. The markup (`popover` and a plain `POST` form) supports all three.
- **Levels in the button test:** "Button" is tested with `edit` and with a generic non-owner, not with `read` and `add` separately.
- **Comment wording:** at `save.ts:67`, "the only way the site writes content" now refers to three functions and should read "the only ways". The line also needs rewrapping.

Temporary files: none left

## Iteration 3 — 2026-12-29 — PASS

### Alignment
The proposal, delta specs, design, tasks and ADR 0010 agree with each other. The `Recipe version` delta replaces the main requirement in full. The new draft requirement narrows the "restore" rule of `recipe-edit` without contradicting it. No blocking `[spec]` findings.

### Checks run
| Command | Result |
|---|---|
| `openspec validate recipe-delete --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 94 files, 1007 tests pass |
| `npm run test:e2e -- tests/e2e/delete-recipe.spec.ts` | 1 passed |
| Browser test `tests/e2e/browser/delete-recipe.spec.ts` | not run (no browser in the agents' sandbox); read only |
| `git status --short` | clean |

### Completeness
Tasks: 12/12. Requirements: 9/9.

### Scenarios
Short names: `delete.test` is `src/routes/ricette/[id]/delete.test.ts`, `page` is `src/routes/ricette/[id]/+page`, `e2e` is `tests/e2e/delete-recipe.spec.ts`, `browser` is `tests/e2e/browser/delete-recipe.spec.ts`.

| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Who can delete | Button | yes | `page.svelte:257`; `page.test.ts:99`, `e2e:28-29` |
| Who can delete | Posted without being owner | yes | `page.server.ts:11`; `delete.test:101`, `e2e:30` |
| Confirmation | Asked first | yes | `page.svelte:259-286`; `page.test.ts:99`, `browser:24-26` |
| Confirmation | Not confirmed | yes | `page.svelte:278-285`; `browser:27-30` |
| Deleting | Deleted | yes | `save.ts:192-210`; `delete.test:78` |
| Deleting | Gone everywhere | yes | cascades; `e2e:36-44` |
| Deleting | Unknown or already deleted | yes | `save.ts:207-209`; `delete.test:108` |
| Deleting | Failed write | yes | `save.ts:208`; `delete.test:118` |
| Deleting | Same title again | yes | `delete.test:160` |
| Edits of a deleted recipe | Saved after deletion | yes | `save.ts:165`; `delete.test:200` |
| Edits of a deleted recipe | Deleted during save | yes | `save.ts:182`; `delete.test:208` |
| Edits of a deleted recipe | Same title added again | yes | `save.ts:169`; `delete.test:179` |
| Edits of a deleted recipe | Added again during save | yes | `save.ts:182`; `delete.test:188` |
| Edits of a deleted recipe | Recipe older than this rule | yes | `recipe-version.ts`; `delete.test:179` (series 0) |
| Unsaved changes | Own draft dropped | yes | `page.svelte:271`; `draft-store.test.ts:149`, `browser:34-35` |
| Earlier drafts | Another browser | yes | `wizard-state.svelte.ts:158`; `wizard-state.test.ts:266` |
| Earlier drafts | Same recipe saved meanwhile | yes | `wizard-state.test.ts:280`; `delete.test:170` (409) |
| Deletions recorded | Recipe deleted | yes | `save.ts:197-203`; `delete.test:78` |
| Deletions recorded | Nothing recorded | yes | `delete.test:101`, `:108` |
| Browser flow | Confirmed after a cancel | yes, by reading | `browser:4-37` |
| Recipe version | Existing database | yes | `migrate.test.ts:166` |
| Recipe version | Growing | yes | `save.ts:83`, `:138`; `delete.test:160`, `:170` |
| Recipe version | Added again | yes | `recipe-version.ts`; `delete.test:160` |

### Quality
The code follows `design.md` and the conventions. It adds no dependency or migration and changes nothing outside the scope. I found no dead code or duplicated functionality.

### Blocking findings
None.

### Non-blocking notes
1. `src/lib/add-content/SummaryScreen.svelte:159`: with JavaScript, saving an edit of a deleted recipe returns a 404 `error` result. The summary then shows the generic "upload failed" message, as if the connection had dropped. The answers stay, which matches the design, but the editor is not told the recipe is gone. This handling predates the change.
2. `src/lib/add-content/wizard-state.svelte.ts:169`: an old edit tab that stays in use after the recipe is added again writes its old-version slot again. That can overwrite unsaved changes of the new recipe made in another tab of the same browser. This is very unlikely.
3. `page.test.ts:99` checks the "Button" scenario only through `isOwner`, not with each of the levels `read`, `add` and `edit`.
4. Cosmetic: `docs/content.md` has an oddly short wrapped line ("are dropped. The"). The comments at `save.ts:68` and `schema.ts:271` are longer than the surrounding lines.
5. The browser test has not been run here. CI, or the human in a normal terminal, needs to run it. That includes the focus behaviour ("Annulla" focused, no `[autofocus]` while the confirmation is closed).

Temporary files: none left (I created none; the tool caches in `$TMPDIR` were not touched).

## Iteration 4 — 2026-12-29 — FAIL

The code works and every local check passes. The failure comes from two main specs that the change now contradicts and that no delta updates.

### Alignment
- Proposal, delta specs, design, tasks and ADR 0011 agree with each other.
- Two main-spec requirements are contradicted (blocking findings 1 and 2).
- **Merge**:
  - The conflicts in `save.ts`, `schema.ts` and `docs/content.md` keep both sides: `deleteRecipe` with `saveIngredientEdit`, both new log actions, and both doc bullets.
  - The ADR is renumbered from 0010 to 0011, and its references in the proposal, design, tasks and docs follow.
  - The session branch is now one commit ahead of the merged one (`c508566`), which only adds `openspec/changes/list-add/evaluation.md`.

### Checks run
| Command | Result |
|---|---|
| `openspec validate recipe-delete --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 95 files, 1037 tests pass |
| `npm run test:e2e -- tests/e2e/delete-recipe.spec.ts` | 1/1 pass |
| `npm run test:e2e -- tests/e2e/edit-recipe.spec.ts` | 5/5 pass |
| `tests/e2e/browser/delete-recipe.spec.ts` | **not run** (no browsers in the agent sandbox); read, and covered by lint, formatting and types |

I did not run `npm run db:generate`, because it can write files. The diff has no change under `drizzle/`, `package.json` or `package-lock.json`, and `activity.action` has only a TypeScript enum change.

### Completeness
Tasks: 12/12. Requirements: 9/9 implemented.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Who can delete | Button | yes | `+page.svelte:257`; `page.test.ts:99`, `e2e/delete-recipe.spec.ts:24` |
| Who can delete | Posted without being the owner | yes | `+page.server.ts` `delete` (`requireOwner`); `delete.test.ts:101` |
| Confirmation | Asked first | yes | `+page.svelte:261-288`; `page.test.ts:99`, browser spec (not run) |
| Confirmation | Not confirmed | yes | `+page.svelte` "Annulla"; browser spec (not run) |
| Deleting | Deleted | yes | `save.ts:212`; `delete.test.ts:78` |
| Deleting | Gone everywhere | yes | `e2e/delete-recipe.spec.ts:24` |
| Deleting | Unknown or already deleted | yes | `save.ts:226-228`; `delete.test.ts:108` |
| Deleting | Failed write | yes | `save.ts:227`; `delete.test.ts:118` |
| Deleting | Same title again | yes | `delete.test.ts:160` |
| Edits of a deleted recipe | Saved after the deletion | yes | `save.ts:186`; `delete.test.ts:200` |
| Edits of a deleted recipe | Deleted during the save | yes | `save.ts:202`; `delete.test.ts:208` |
| Edits of a deleted recipe | Same title added again | yes | `save.ts:189`; `delete.test.ts:179` |
| Edits of a deleted recipe | Added again during the save | yes | `save.ts:202`; `delete.test.ts:188` |
| Edits of a deleted recipe | Recipe older than this rule | yes | `recipe-version.ts`; `delete.test.ts:179` (series 0) |
| Unsaved changes | Own draft dropped | yes | `+page.svelte` `onsubmit`; `draft-store.test.ts`, browser spec (not run) |
| Drafts of an earlier recipe | Another browser | yes | `wizard-state.svelte.ts:158`; `wizard-state.test.ts:298` |
| Drafts of an earlier recipe | Same recipe saved | yes | `wizard-state.test.ts:311`; `delete.test.ts:170` (409) |
| Deleted recipes are recorded | Recipe deleted | yes | `save.ts:217`; `delete.test.ts:78` |
| Deleted recipes are recorded | Nothing recorded | yes | `delete.test.ts:101`, `:108` |
| Delete a recipe flow | Confirmed after a cancel | by reading | `tests/e2e/browser/delete-recipe.spec.ts` (not run) |
| Recipe version | Existing database | yes | `migrate.test.ts:145` |
| Recipe version | Growing | yes | `save.ts:93`, `:159`; `delete.test.ts:170`, `recipe-version.test.ts` |
| Recipe version | Added again | yes | `delete.test.ts:160` |

### Quality
- The code follows `design.md` and the conventions.
- I found no dead code, no duplicated functionality, no new dependency and nothing outside the scope.

### Blocking findings
1. **[spec]** `openspec/specs/content-add-save/spec.md:7` and `:17-19`
   - **What happens**: the spec says "The rows SHALL be the ones the first load would write for the same content", and the scenario "Same rows as the first load" requires equal rows. A recipe added from the site now gets `version = series × 1,000,000 + 1` (`src/lib/server/add-content/save.ts:93`), while the first load writes 1.
   - **Expected**: a `content-add-save` delta that modifies this requirement and excepts `version`. The `recipe-schema` delta contradicts it and the change has no such delta.
   - **How to reproduce**: remove the two added lines that copy `version` into the other database (`src/routes/aggiungi/save.test.ts:212-214`). The final `toEqual(await dump(otherDb))` then compares a series version with 1 and fails. I did not run this, since I modify nothing.

2. **[spec]** `openspec/specs/recipe-edit/spec.md:181`
   - **What happens**: the spec says "The unsaved changes SHALL leave the browser only after a successful save or a confirmed cancellation." The change removes them in two other cases:
     - when the deletion is confirmed (`src/routes/ricette/[id]/+page.svelte`, `onsubmit`), even if the deletion then fails with 500, as `design.md` accepts;
     - when the edit of a new recipe at the same address is opened (`src/lib/add-content/wizard-state.svelte.ts:158`).
   - **Expected**: a `recipe-edit` delta that states these exceptions. The sentence sits in "Edit without an answer", but it is worded as absolute.
   - **How to reproduce**: compare that line with the delta requirements "Unsaved changes of a deleted recipe" and "Drafts of an earlier recipe at the same address".

### Non-blocking notes
- The YAML backup does not carry `version`, so recipes restored from it would be series 0. Drafts and open edits started on a site-added recipe would then be treated as belonging to a deleted one (404, draft dropped). This only matters after a restore.
- `openspec/specs/recipe-page/spec.md:327` puts the notes "at the bottom", and the owner now has "Elimina" below them.
- `src/lib/server/add-content/save.ts:79` and `docs/content.md:54-58` have uneven line wrapping after the edits and merge.

Temporary files: none left

## Iteration 5 — 2026-12-29 — PASS

No blocking findings. I judged the whole current state, not only the changed spec deltas.

### Alignment
- Proposal, delta specs, design, tasks and ADR 0011 agree.
- Each MODIFIED requirement keeps all the main spec's scenarios.
- The last commit's deltas (`recipe-edit`, `content-add-save`) resolve the clashes with the main specs that this change introduces. I found no new contradiction or duplicate.

### Checks run
| Command | Result |
|---|---|
| `openspec validate recipe-delete --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 95 files, 1037 tests passed |
| `npm run test:e2e -- tests/e2e/delete-recipe.spec.ts` | 1 passed |
| `tests/e2e/browser/delete-recipe.spec.ts` | **not run** (no browser starts in the sandbox); checked by reading, lint and types |
| `git status --short` | clean |

### Completeness
Tasks: 12/12. Requirements: 13/13.

### Scenarios
Short names:
- `save.ts` = `src/lib/server/add-content/save.ts`
- `+page` = `src/routes/ricette/[id]/+page.svelte`
- `delete.test` and `page.test` are in `src/routes/ricette/[id]/`
- `edit.test` = `src/routes/modifica/save.test.ts`
- `add.test` = `src/routes/aggiungi/save.test.ts`
- `state.test` = `src/lib/add-content/wizard-state.test.ts`
- `e2e` and `browser` are the two `delete-recipe.spec.ts` files

| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Who can delete | Button | yes | `+page:257`; `page.test:99`, `e2e:28` |
| | Posted without being owner | yes | `+page.server.ts:11`; `delete.test:101`, `e2e:30` |
| Confirmation | Asked first | yes | `+page:259-283`; `page.test:99`, `browser:24-26` |
| | Not confirmed | yes | `+page:279-283`; `browser:27-30` |
| Deleting | Deleted | yes | `save.ts:212`; `delete.test:78`, `e2e:33` |
| | Gone everywhere | yes | `e2e:36-44` |
| | Unknown or already deleted | yes | `+page.server.ts:12`; `delete.test:108`, `e2e:45` |
| | Failed write | yes | `save.ts:212`; `delete.test:118` |
| | Same title again | yes | `delete.test:160` |
| Edits of a deleted recipe | Saved after deletion | yes | `save.ts:179`; `delete.test:200` |
| | Deleted during save | yes | `save.ts:202`; `delete.test:208` |
| | Same title added again | yes | `save.ts:189`; `delete.test:179` |
| | Added again during save | yes | `save.ts:202`; `delete.test:188` |
| | Recipe older than this rule | yes | `recipe-version.ts:11`; `delete.test:179` |
| Unsaved changes of a deleted recipe | Own draft dropped | yes | `+page:273`; `draft-store.test:149`, `browser:35` |
| Drafts of an earlier recipe | Another browser | yes | `wizard-state.svelte.ts:158`; `state.test:298` |
| | Same recipe saved meanwhile | yes | `state.test:312`, `delete.test:170` |
| Deleted recipes recorded | Recipe deleted | yes | `save.ts:212`; `delete.test:78` |
| | Nothing recorded | yes | `delete.test:101,108` |
| Delete a recipe flow | Confirmed after a cancel | yes, by reading | `browser:4-37` (not run) |
| Addition saved | Recipe with new ingredient | yes | `add.test:91` |
| | Ingredient alone | yes | `add.test:123` |
| | Same rows as first load | yes | `add.test:169` |
| | Groups not used | yes | `add.test:218` |
| Unsaved changes kept | Restored | yes | `state.test:283` |
| | Changed and put back | yes | `state.test:321` |
| | Apart from adding | yes | `state.test:283` |
| | Damaged slot | yes | `state.test:338-357`, `draft-store.test:46` |
| Concurrent save refused | Second save | yes | `edit.test:312` |
| | Same moment | yes | `edit.test:347` |
| | Old unsaved changes | yes | `state.test:312`, `edit.test:312` |
| | Starting again | yes | `tests/e2e/browser/edit-recipe.spec.ts` (not run) |
| | Version missing or wrong | yes | `edit.test:205` |
| Edit without an answer | Body over limit | yes | `edit.test:220` |
| | After the save | yes | `tests/e2e/browser/edit-recipe.spec.ts` (not run) |
| Recipe version | Existing database | yes | `migrate.test.ts:145` |
| | Growing | yes | `save.ts:93`; `delete.test:170`, `recipe-version.test.ts:7,15` |
| | Added again | yes (random series) | `delete.test:160` |

### Quality
The code follows `design.md` and the conventions. It adds no runtime dependency and no migration, and I found no dead code or changes outside the scope.

### Blocking findings
None.

### Non-blocking notes
1. `openspec/changes/recipe-delete/design.md`, "Context": it is out of date since the session merge. `ingredient-edit` is no longer "built in parallel", and `saveIngredientEdit` also writes content.
2. `openspec/specs/recipe-page/spec.md:327` says the notes are "at the bottom, after the steps". The owner now has "Elimina" below them. It is a control rather than a page part, so I don't count it as a contradiction.
3. The `content-add-save` delta says the rows match the first load except `version`. `author` can differ too, which was already true before this change.
4. `src/lib/add-content/draft-store.ts:127`: `discardEdit` has no blank line or doc comment of its own.
5. `src/lib/server/add-content/save.ts:78` and the new paragraph in `docs/content.md` (around "are dropped. The") are wrapped unevenly.

Temporary files: none left that I created by hand. The tool caches in `$TMPDIR` (`node-compile-cache`, `playwright-transform-cache-501`, `tsx-501`) are shared, so I did not delete them.
