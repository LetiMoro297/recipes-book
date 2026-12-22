## Context

`add-site-wizard-shell` gave the mechanism (screens as data in `flow.ts`, pure answer logic in `wizard.ts`, the draft in `localStorage`, the screen and the entry in the URL, the guard in the layout) and the model of a save: the ingredient summary posts the draft in one hidden field to `?/save`, the server re-validates it (`parseIngredientDraft`), runs `checkAddition` then `save`, and redirects; errors come back as `PageError[]` shown on the summary. `add-site-wizard-lists` gave the lists and left "the hook" (see its archived design): `recipeOf`, `pendingOf`, `entryProblem`, the draft's `new_ingredients`. This change **follows those seams**; the small changes to them are under "Seams touched".

## The flow

The recipe flow, with a pending ingredient:

```
title … tools, lines_grouped, ingredients, steps_grouped, steps, new_ingredients, riepilogo
```

`new_ingredients` exists **only while the draft has a pending ingredient** (a registered new ingredient that a line uses). `flowOf(kind, draft)` finally uses its `draft` parameter, the seam the shell left for conditional screens: it inserts `{ id: 'new_ingredients', type: 'create' }` before `riepilogo` when `pendingOf(draft)` is not empty. `WizardState.flow` already derives from the draft, so the screen appears the moment a line registers a new ingredient and vanishes when none is left. The empty-draft flow, the progress "Domanda N di 15" and every shell test keep their numbers; with pending ingredients the hub counts as one more question ("di 16").

Why a screen after the whole recipe and not an interruption at the line: the human decided it (the recipe is written first, then the missing ingredients one at a time), and the lists' hub-and-entry pattern already exists.

`pendingOf(draft, choices?)`: `choices` becomes optional (as in `isDone`): without it nothing is filtered by the database, which is right for the flow, because the wizard registers a name only when it is **not** in the database. The server and the hub pass the database's ingredients, so one created by someone else in the meantime is not asked again.

New member of `Screen`: `{ id: 'new_ingredients'; type: 'create' }`. `isDone`: done when every pending ingredient has a complete draft (below); with no pending it is done. The summary is reachable only after it, so a recipe cannot be saved with an ingredient that is not described (the server checks it again).

## The created ingredients

**Draft**: `ingredient_drafts` (id → the ingredient's answers **without** `name`), next to `new_ingredients` (id → name). The name is not asked: the lines already hold the id and `idFromName(name) = id` must stay true, so renaming would break the lines; to rename, the person goes back to the line and types another name (`pruneNewIngredients` then drops the old registration and, now, its answers). `pruneNewIngredients` also drops `ingredient_drafts` whose id is no longer registered. The stored format keeps `v: 1`: a draft without the key loads the same.

**Fields asked** for a created ingredient: the ingredient catalogue's fields except `name` (`category`, `cost`, `diet`, `description`, `months`, `origin`, `allergens`), each with the core's question, hint and `checkAnswer` (options of `category` from the database; `cost`, `diet`, `months`, `origin`, `allergens` have fixed options). The first three are required.

**Pure rules** (`src/lib/add-content/created.ts`, browser-safe, never mutating, unit-tested): `createdFields` (the fields above), `createdProblem(draft, id, choices?)` (the first field missing or wrong with the core's error, or `undefined`: the one definition of "described", used by `isDone`, the hub and the server), `setCreatedValue(draft, id, key, value)` (a blank optional removes the value; an empty draft of an id is removed), `ingredientDraftOf(draft, id)` (the core's `IngredientDraft`: the answers plus `name` from `new_ingredients`).

**Screens**: the hub (`CreateScreen.svelte`, in the map as `create`) is built like the list screen: heading and hint from `labels.ts`, an ordered list of the pending ingredients in order of first use, each with its name, "Fatto" or "Da completare: <question>" and a link ("Crea" for an ingredient not started, "Modifica" otherwise) to its first screen; the first not done is the primary action, which is what leads the person **one at a time**. "Precedente" goes to the steps, "Avanti" is refused with "Completa gli ingredienti segnati." while one is not done. After the last field of an ingredient the person is back on the hub, which now offers the next one: as in the lists, one extra tap, no loop.

**Entry screens**: an ingredient's fields are field screens with the shell's `entry` reference, so `FieldScreen` renders them with no new component: `EntryRef.list` becomes `ListKey | 'new_ingredients'`, `number` is the ingredient's 1-based position in `pendingOf` order, and `entryScreen`, `entryStep` and `entryReachable` get the one extra case (reachable when the hub is reachable, `number` is at most the pending count, and every earlier field is done; no "length + 1": nothing is added by hand). Values go through `setCreatedValue` instead of `setEntryValue` in `submit` and are read back by `inputOf`. The line above the question reads "Ingrediente nuovo: Peperoncino" (the name from `new_ingredients`), no progress line. Address: `/aggiungi/ricetta/new_ingredients/<number>/<field>` through the existing `addEntryPath`, the existing route `[step]/[entry=entryNumber]/[field]/` and matcher; its `load` knows the step `new_ingredients` and the fields of `createdFields`. A position is not an id, but the answers are keyed by id, so editing a line (which may change the order) never mixes answers up.

## The summary

`riepilogo` of a recipe: the rows and lists as today, then for each created ingredient a row (`summaryRows` gives it an `entries`-shaped item: `text` is the name and its answers in words, e.g. "Peperoncino: Verdura, costo basso, vegano", with a "Modifica" link to its first screen and one to the hub), then the **photo hint**, the errors, and the form (`?/save`, the draft in a hidden field, "Precedente" and "Salva la ricetta"). The old line "Ingredienti nuovi da creare dopo la ricetta" and the note "Il salvataggio della ricetta non è ancora disponibile." are removed (their labels with them).

`saveFailedLabel` becomes a function of the kind: "L'ingrediente non è stato salvato:" / "La ricetta non è stata salvata:".

**Photo hint**: after the redirect the person is on the recipe page, which this change does not touch, so the hint is **before** saving, on the summary: "Per aggiungere una foto, dopo il salvataggio copia il file in `<folder>/<id>.jpg` (anche png, webp, jpeg)", once for the recipe (`<inbox>/recipes/<id>`) and once for each new ingredient (`<inbox>/ingredients/<id>`). The ids come from the draft (`idFromName`), the folders from the step page's `load` (the configured inbox, `data/photos` by default), computed with one helper exported from `save.ts` (`photoFolderOf(photosInboxPath, kind)`, which `save` itself uses for `photoFolder`): the formula stays in one place. Nothing is copied, read or checked.

## The save action

The step page's action `save` serves `riepilogo` of both kinds (404 for any other kind or step, as today). For a recipe:

1. `parseRecipeDraft(text, choices, existingIds)` (`submit.ts`, next to `parseIngredientDraft`, which shares its field loop through one internal function; its behaviour does not change) returns `{ ok, recipe, ingredients }` or `PageError[]`.
2. `checkAddition({ recipe, ingredients }, readExisting(...))`: refused → 422 with `pageErrors`.
3. `save(check, db, paths)`: the core writes the new ingredients first and the recipe last, runs the import, and undoes its own files on any failure; refused → 500 with `pageErrors`.
4. Success: `redirect(303, recipePath(id of the saved recipe))`. The files stay uncommitted (no git in the app); the human commits.

An existing recipe id comes back from `checkAddition` as `L'id "<id>" esiste già: scegli un altro nome.` for `title`, linked to the `title` screen. Add only: nothing is ever overwritten (`save` writes with `wx`).

### `parseRecipeDraft`: the browser is not trusted

Everything below is decided on the server from the posted JSON alone; the wizard's own checks are for the person's comfort only.

1. Not JSON, not an object, or an array: `La bozza inviata non è valida.` (400).
2. The recipe's non-list fields: the same rules as `parseIngredientDraft`: only the catalogue's keys, `rightType`, `checkAnswer` with the database's options (`course`, `tools`).
3. `lines_grouped` and `steps_grouped`: must be booleans; missing gives "Scegli una risposta." for that screen, another type "Questa risposta non è del tipo giusto.".
4. `new_ingredients`: an object of strings whose id is `idFromName(name)`; a pair that is not (or a name over the limit) refuses the draft as not valid, the wizard never writes one. A registered name used by no line is ignored.
5. Each list: an array (not over the limit); each entry an object whose keys are the entry's catalogue keys with the right type and texts within the limit (otherwise the draft is refused as not valid: the wizard never sends them); then `entryProblem(listField, entry, grouped, choices, new_ingredients)` for **every** entry, with the database's options and the registered new ingredients: its error, prefixed by the entry's name ("Ingrediente 2: …"), with `field` the list and `entry` `{ number, field }` for the link. An empty list gives the core's "Questa risposta è obbligatoria." for the list.
6. Pending ingredients: `pendingIngredients(recipe, existing ids, [])` in order. Each takes its answers from `ingredient_drafts[id]` (an id not pending is ignored), the same field loop with the database's options, plus `name` from `new_ingredients`; an error is prefixed by the ingredient's name, with `field: 'new_ingredients'` and `entry` its position and the field (a missing required answer links to that screen).
7. Only if everything passed: `{ recipe: { …fields, ingredients, steps, lines_grouped, steps_grouped, new_ingredients }, ingredients: [drafts] }`; `checkAddition` then re-checks every file with the import's own rules, so a refused line (a unit that is not a unit, a group on some lines only) cannot get past the server.

The errors are collected, not first-only, as in `parseIngredientDraft`; a draft with a structural problem (1, 4, a type or limit breach in 5) answers only that.

### Limits

`src/lib/add-content/limits.ts`: `maxEntries = 100` (per list; also the cap of `new_ingredients`) and `maxTextLength = 5000` characters (per text value), with `textLimitError(value)` giving the Italian message. Used in three places, all consistent: the wizard (`readAnswer` refuses an over-long typed text; `setEntryValue` refuses an entry beyond the cap and the list screen hides "Aggiungi" there), `sanitizeDraft` (drops an entry beyond the cap and a value over the limit: the lists' Evaluator noted it had none) and the server (above). The numbers are generous for a recipe and small enough to bound the work and the memory of one request; the whole body is also bounded by the framework's own limit. The core's `checkAnswer` is not touched: it serves the terminal too.

## Errors and their links

`PageError` gains an optional `entry?: { number: number; field: string }`: with `field` (the screen id) it names the entry screen to link to. `fixable` in the summary links an error with an entry to `addEntryPath(kind, field, number, entry.field)` when that screen exists, else to the screen of `field` (`ingredients` and `steps` lists, `new_ingredients` hub, `title`, `servings`… as today), else no link.

`pageErrors(result, pending?)` (`submit.ts`) keeps its shape for the ingredient save and, given the recipe's pending ingredients in order, turns an error of `checkAddition` on an ingredient file into `field: 'new_ingredients'` with `entry` its position and the YAML key (when that key is a question of a created ingredient; an error on `name` has no link, it cannot be fixed there); an error on the recipe file keeps the YAML key as `field` (all those keys are screen ids). The import's own errors keep going through `formatErrors`.

The stored draft is untouched by a refused save: the form's enhance callback discards it only on a redirect (`onsaved`), as today; `WizardState.discard()` empties only the recipe's draft, never the ingredient's.

## Seams touched

- `flow.ts`: `Screen` member `create`, `flowOf` uses its `draft`, `isDone` case, `EntryRef.list` widened, the extra case of `entryScreen`/`entryStep`/`entryReachable`.
- `lists.ts`: `pendingOf` with optional `choices`; `pruneNewIngredients` also prunes `ingredient_drafts`.
- `wizard.ts`: `submit`/`inputOf` for a created ingredient's entry; `readAnswer` applies the text limit; `summaryRows` gets the created ingredients; the progress counts the hub like any question.
- `draft-store.ts`: `sanitizeDraft` reads `ingredient_drafts` (for registered ids only, field by field with `createdFields`) and applies the limits.
- `wizard-state.svelte.ts`: `redirectTarget` for the new entry addresses (no change to its logic beyond `entryScreen`).
- `screens.ts`: `ScreenProps` gets `photoFolders?`; the map gets `create`. `FieldScreen.svelte`: the label of a created ingredient's entry. `SummaryScreen.svelte`: as above.
- `[step]/+page.server.ts` (the `load` knows `new_ingredients`, returns the photo folders; the action serves both kinds) and the entry route's `+page.server.ts` (404 rules for `new_ingredients`).
- `save.ts`: only the exported `photoFolderOf`; no write code is added or changed.
- `labels.ts`: the new texts; `saveFailedLabel` becomes a function; `recipeNotFinishedNote` and `pendingIngredientsLabel` are removed.

The terminal flow, the core's catalogue, `checkAddition`, the import and `urls.ts` are not touched.

## Security

- **The browser is not trusted** (above): every entry, `new_ingredients` and every created ingredient is re-validated on the server; limits bound the input; texts reach the page only as text (no `{@html}`).
- Write pages stay always available: no localhost guard, no login (the shell's accepted risk, unchanged). Add only; an existing id is refused by `checkAddition` and again by `save` (`wx`).
- One write seam, `save`: no module under `src/routes/aggiungi/` or `src/lib/add-content/` imports `node:fs` (the shell's test covers the new files). Hosting is not decided and nothing here depends on where the content lives. ADR 0002 stays as is; no new ADR (the decisions are technical or the human's, recorded here).
- The photo hint shows the server's configured inbox path to the person who is saving; accepted, as the write pages are open to whoever reaches them.

## Tests

- **Unit** (Vitest, node), almost everything; nothing touches the real `content/` or `data/` (temporary project and database as the shell's `save.test.ts`): `created.ts` (fields, problems, set, draft of an id, prune), `limits.ts`, `flow` (the conditional screen, `isDone`, reachability and `entryReachable` for the created ingredients), `wizard` (`submit` and `inputOf` for them, `summaryRows`, progress), `draft-store` (`ingredient_drafts`, limits, hostile values), `parseRecipeDraft` (valid recipe; each way of tampering: list entry with a unit that does not exist, unit without quantity, group on some lines only, line naming an ingredient neither in the database nor registered, `new_ingredients` with a wrong id, a missing groups answer, an over-long text, too many entries, a created ingredient with a wrong `category` or missing `cost`; prototype keys), `pageErrors` (links), the labels, the components rendered on the server (`CreateScreen`, the entry variant of `FieldScreen`, `SummaryScreen` with the form, the photo hint, the errors and the links), the step page rendering every screen. The **action** is tested in `src/routes/aggiungi/save.test.ts` with a temporary content folder and database: a recipe with all its ingredients existing, one and two new ingredients (files written, ingredients first, 303 to `/ricette/<id>`), an existing id refused with nothing written, tampered drafts refused with nothing written, the wrong place 404.
- **e2e** (HTTP only, as the shell: no browser exists), only what needs the real server and a real database: the recipe summary now has the form and the button, `new_ingredients` and its entry address answer 200 with an empty draft and 404 on a wrong field, a recipe with one new ingredient is posted and answers 303 to the new recipe whose page then answers 200 and the ingredient's page too, the same post again is refused with the existing id, and a tampered post is refused with nothing written.
- **Manual** (`docs/manual-steps.md`, "Aggiungi"): what needs a browser: a recipe written to the end and saved, landing on the new recipe with the draft gone and "Riprendi" no longer offered; a recipe with one and with two new ingredients created in order through the hub, Back inside an ingredient, the hub's "Avanti" blocked while one is not done, a line renamed so that the pending ingredient disappears; an import error linking to the right screen and the draft kept after the failure; the photo hint; the look at 360 and 1280 px. Browser e2e is the roadmap idea "Browser e2e tests".

## Runtime dependencies

None.

## Decisions to know

- **Hub screen and entry screens for created ingredients**, the lists' pattern: no new mechanism, `FieldScreen` unchanged in kind, Back and reload as everywhere.
- **The name is not asked again**: the lines hold the id; the person renames by changing the line.
- **Answers keyed by id, screens by position**: a changed line cannot mix answers up.
- **Errors before saving** are the errors of the save attempt, shown on the summary with nothing written (the shell's model); there is no separate dry run.
- **The photo hint before saving**: the redirect goes to a page this change does not touch.
- **Limits in one small module**, shared by the wizard, the stored draft and the server.
