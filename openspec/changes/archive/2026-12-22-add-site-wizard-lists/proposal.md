## Why

The site wizard (`add-site-wizard-shell`) asks every simple field of a recipe but not its two lists, the ingredient lines and the steps, so a recipe cannot be completed. This second change of three adds the **repeatable screens**: the person writes one line (or step) after another, goes back to edit, remove or reorder one, and answers the upfront question about groups. The recipe is still **not saved** (that is `add-site-wizard-finish`).

## What Changes

- **Groups question**, asked once per list, right before the list it concerns (`lines_grouped` before the ingredients, `steps_grouped` before the steps): "Sì" or "No", required. All or none per list (`docs/content.md`): a grouped list needs a group on every entry.
- **List screen** (`ingredients`, `steps`): the hub of a list. It shows the entries written so far as a readable ordered list, each with "Modifica", "Su", "Giù" and "Togli" (with a confirmation), "Aggiungi un ingrediente" / "Aggiungi un passaggio", and "Precedente" / "Avanti". "Avanti" needs at least one entry and every entry complete.
- **Entry screens**: adding or editing an entry is a short run of one-field screens with the core's question and hint (`lineFields`, `stepFields`), "Precedente" / "Avanti" / "Salta" as in the shell. `unit` is asked only after a quantity, `group` only in a grouped list (then required). Each screen is its own address, so Back and reload work.
- **Ingredient of a line**: typed with suggestions from the database. A name that is not an ingredient yet is registered as **pending** in the draft through the core (`addNewIngredient`) and the line says so ("sarà creato dopo la ricetta"). Creating it is left to `add-site-wizard-finish`.
- **Draft**: the lists, the two groups answers and the pending ingredients are kept in `localStorage` with the other answers, and re-checked when loaded.
- **Summary**: the recipe's `riepilogo` shows the groups answers and a readable list of the entries (each with a "Modifica" link to its screen) and the pending ingredients. It is **still the last screen of the recipe path**: no save form.
- Docs: `README.md`, `docs/content.md`, `docs/manual-steps.md` (browser-only checks); specs `site-add-wizard` and `site-urls`.

Out of scope:

- Saving the recipe, the creation of the pending ingredients, the import errors of a recipe, the redirect to the recipe, the photo hint: `add-site-wizard-finish`.
- A new unit, tool, course or category created from the flow (they are chosen among existing ones); photos; editing an existing recipe.
- Drag and drop, a search box for ingredients beyond the browser's own suggestions, editing a single field of an entry without passing through the others.
- Any change to the core, to `save`, to the check, to the import, to the terminal flow or to ADR 0002; any guard on the write pages.
- Browser tests (none exist): what only a browser shows is a manual step.

## Dependencies

`add-site-wizard-shell` (done). Depended on by `add-site-wizard-finish` (not planned here).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `site-add-wizard`: the recipe flow gains the groups and list screens and the entry screens; progress, summary, stored draft and screen-type requirements change accordingly.
- `site-urls`: the paths of the entry screens and their matcher.

## Impact

New: `src/lib/add-content/lists.ts` (pure rules of entries, groups and pending ingredients), `GroupsScreen.svelte`, `ListScreen.svelte`, the route `src/routes/aggiungi/[kind=addKind]/[step]/[entry=entryNumber]/[field]/`, the matcher `entryNumber`. Changed: `flow.ts`, `wizard.ts`, `draft-store.ts`, `wizard-state.svelte.ts`, `screens.ts`, `FieldScreen.svelte`, `SummaryScreen.svelte`, the wizard layout and step page, `urls.ts`, `params.ts`, `labels.ts`, and the tests that count the recipe's screens. No new dependency, no migration, no change to the core or to `save`.
