## Why

The human wants to add a recipe or an ingredient from the site without writing YAML. The core (`add-content-core`) gives the questions, the draft and the check; `save` (`add-content-save`) writes. What is missing is the site front end. It is built in three changes; this first one is the **shell** the other two extend: how a screen is declared, how the draft is held, how back/next and errors work, and the two entry pages. It also gives the person something usable at once: adding an ingredient alone, from the first question to the saved ingredient.

## What Changes

- **Menu entry "Aggiungi"** (third entry of the side menu) leading to the **choice page** `/aggiungi`: "Una ricetta" or "Un ingrediente" (an ingredient can be added alone).
- **Wizard mechanism**, one question per screen: question and hint of the core's catalogue, the right input for the kind of field, "Precedente" / "Avanti" (or "Salta" for a blank optional answer), the wrong answer shown at once and blocking "Avanti", a progress line. Screens are declared as data (`Flow`: ordered `Screen`s with a `type`), so the next changes add screens without touching the mechanism.
- **The draft lives in the browser** (`localStorage`, one slot per kind) and reaches the server only in the final save. It survives a reload or a closed tab; the choice page offers "Riprendi" or "Ricomincia".
- **Screens of the simple fields** of the recipe (everything but ingredient lines and steps) and of the ingredient. Choice fields take their options from the database (`readChoices`); the flow never extends them.
- **Standalone ingredient path to its end**: the last screen of this change is the ingredient's summary `riepilogo` with "Salva l'ingrediente": the server checks the draft again (`checkAddition`), `save` writes and imports, and the person lands on the new ingredient's page. Errors are shown in Italian with a link back to the screen that fixes them.
- **Recipe path**: its last screen in this change is the recipe's summary `riepilogo`, which lists the answers with "Modifica" links and has **no save** yet (a recipe needs lines and steps). It is the hook for `add-site-wizard-lists` (inserts its screens before it) and `add-site-wizard-finish` (gives it the save).
- The write pages are **always available**: no localhost guard, no login (the human's choice; risk and the roadmap idea in `design.md`).
- Docs: `README.md`, `docs/content.md`, `docs/manual-steps.md`; specs `site-menu` and `site-urls` updated.

Out of scope:

- Repeatable screens (ingredient lines, steps, the question about groups): `add-site-wizard-lists`.
- Saving a recipe, the missing ingredients created after it, the import errors of a recipe, the redirect to a recipe, the photo hint: `add-site-wizard-finish`.
- Photos, editing an existing recipe or ingredient, a new choice value (unit, tool, course, category) created from the flow.
- Any guard or login on the write pages; any change to the core, to `save`, to the import or to ADR 0002.
- Browser (e2e with a browser) tests: none exist yet; what only a browser shows is a manual step.

## Dependencies

`add-content-save` (done, which depends on `add-content-core`). Independent of `add-terminal-command`. Depended on by `add-site-wizard-lists` → `add-site-wizard-finish` (not planned here).

## Capabilities

### New Capabilities

- `site-add-wizard`: the choice page, the flow of screens, the draft in the browser, the questions, back/next and errors, the summary, and the save of a standalone ingredient.

### Modified Capabilities

- `site-menu`: the third entry "Aggiungi".
- `site-urls`: the paths `/aggiungi`, `/aggiungi/<kind>`, `/aggiungi/<kind>/<screen>` and their builders.

## Impact

New: `src/lib/add-content/` (`flow.ts`, `wizard.ts`, `draft-store.ts`, browser-safe, shared with any front end), `src/lib/server/add-content/submit.ts`, the components of the wizard in `src/lib/add-content/` (Svelte), the routes `src/routes/aggiungi/`, the matcher `addKind` in `src/params.ts`. Changed: `src/lib/labels.ts`, `src/lib/urls.ts`, `src/lib/site-menu.ts`, the menu tests and `e2e/site-menu.spec.ts`. No new dependency, no migration, no change to the core or to `save`.
