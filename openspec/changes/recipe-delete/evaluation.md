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
