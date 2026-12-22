## Why

The site wizard (`add-site-wizard-shell`, `add-site-wizard-lists`) lets a person write a whole recipe but not save it: the recipe summary has no save form, and a line may name an ingredient that does not exist yet. This third change of three **finishes the recipe flow**: the missing ingredients are created one at a time after the recipe, the whole addition is checked and saved, and the person lands on the new recipe.

## What Changes

- **Created ingredients**: when a line names an ingredient that does not exist, a screen `new_ingredients` joins the recipe flow between `steps` and `riepilogo`. It is a hub like a list screen: it shows the missing ingredients in order of first use, each "Da completare" or done, and leads the person to the first one not done. Each ingredient is described one field at a time (the ingredient catalogue's questions except the name, which the lines already fixed), at its own address `/aggiungi/ricetta/new_ingredients/<number>/<field>`. The answers are kept in the recipe's draft.
- **Summary**: shows the new ingredients with their answers and "Modifica" links, the photo hint (where to drop a photo, for the recipe and for each new ingredient), and the form with the button "Salva la ricetta". The "not yet available" note goes away. Its error heading reads for a recipe too ("La ricetta non è stata salvata:").
- **Save action** (`?/save` of the recipe summary): the draft is untrusted, so the server **re-validates everything** (`parseRecipeDraft`: simple fields, groups answers, every list entry and `new_ingredients` with `entryProblem` and the database's options, every created ingredient with `checkAnswer`, size limits), then `checkAddition`, then `save` (new ingredients first, the recipe last, undone on failure), then a 303 redirect to the new recipe. An existing id is refused. The files are left uncommitted.
- **Errors**: the refused save shows its errors on the summary, each with "Correggi" to the screen that fixes it, down to the entry's own screen (`ingredients/2/unit`) or the created ingredient's (`new_ingredients/1/category`). The stored draft is discarded only on success.
- **Limits** (small): at most 100 entries per list and 5000 characters per text, checked by the wizard, by the stored draft's `sanitizeDraft` and by the server.
- Docs: `README.md`, `docs/content.md` ("Site wizard"), `docs/manual-steps.md`; specs `site-add-wizard`.

Out of scope:

- Photos: the flow only says where to drop the file; nothing is copied or checked.
- Editing an existing recipe or ingredient; a new unit, tool, course or category created from the flow (chosen among existing ones); asking the name of a created ingredient again.
- Any git operation (the files stay uncommitted, the human commits), a guard or login on the write pages (accepted risk of the shell), a decision on hosting, a new ADR, a new write seam, a change to the core's catalogue, to `checkAddition`, to the import or to the terminal flow.
- Browser tests (none exist): what only a browser shows is a manual step.

## Dependencies

`add-site-wizard-lists` (done). Nothing depends on this change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `site-add-wizard`: the recipe flow gains the conditional `new_ingredients` screen and the entry screens of created ingredients; the summary, the recipe save, the errors, the stored draft, the entry addresses and the screen-type requirements change accordingly; limits and the photo hint are new.

## Impact

New: `src/lib/add-content/limits.ts`, `CreateScreen.svelte`. Changed: `flow.ts`, `lists.ts`, `wizard.ts`, `draft-store.ts`, `wizard-state.svelte.ts`, `screens.ts`, `FieldScreen.svelte`, `SummaryScreen.svelte`, `page-error.ts`, `labels.ts`, the step page and its `+page.server.ts` (action, load), the entry route's load, `src/lib/server/add-content/submit.ts` (`parseRecipeDraft`, `pageErrors`) and `save.ts` (one exported helper for the photo folder, no new write code), the tests that count screens or expect the old note, `docs/` and `README.md`. No new dependency, no migration, no change to the core's catalogue, `checkAddition`, the import or the terminal.
