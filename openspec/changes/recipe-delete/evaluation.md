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
