## Context

The shell (`add-site-wizard-shell`) gives the mechanism: a flow of screens declared as data (`flow.ts`), the pure answer logic (`wizard.ts`), the draft in `localStorage` (`draft-store.ts`, `wizard-state.svelte.ts`), one component per screen type (`screens.ts`), the screen in the URL, and a layout that restores the draft and replaces an address the draft does not reach. The recipe flow today ends `…, tools, riepilogo` with no screen for the two `list` fields. This change gives them screens and **follows those seams**; the changes to the shell's modules are listed under "Seams touched".

The core already has everything the lists need: `lineFields` and `stepFields` (Italian question and hint, `parseAnswer`, `checkAnswer`), `RecipeDraft` (`ingredients`, `steps`, `lines_grouped`, `steps_grouped`, `new_ingredients`), `addNewIngredient` and `pendingIngredients`. The site adds no question of its own except the two **groups questions**, which the catalogue does not have (the terminal flow writes its own wording): their texts are in `labels.ts`.

## The flow

`flowOf('recipe')` puts, in the place of each `list` field of the catalogue, a **groups screen** then a **list screen**:

```
title … tools, lines_grouped, ingredients, steps_grouped, steps, riepilogo
```

15 question screens, then the summary. Screen ids are the draft keys (`lines_grouped`, `steps_grouped`) and the catalogue keys (`ingredients`, `steps`), as in the shell. The groups question is asked **right before its list**, not both at the start (as the terminal does): the person is already thinking about that list, and "Precedente" from the list reaches it, so the answer can be changed. The draft keeps the same answer either way.

New members of `Screen`:

- `{ type: 'groups'; id; list }`: a yes/no question for the list `ingredients` or `steps`.
- `{ type: 'list'; id; field }`: the list screen (the hub of one list); `field` is the catalogue's `list` field, so the entry fields are `field.fields`.
- `field` screens gain an optional `entry: { list, number }`. Such a screen is **not part of the flow** (their number depends on the draft); it is built by `entryScreen` for the entry address (below), and rendered by the same `FieldScreen`.

`isDone`: `groups` is done when the draft holds a boolean for it; `list` is done when it has at least one entry and no entry has a problem (below). `flowOf`'s unused `draft` parameter stays unused: the screens do not depend on the answers; only the entries' fields do.

## The draft

The wizard draft keeps the shell's flat shape and uses the core's recipe keys, **absent until answered**: `lines_grouped`, `steps_grouped` (booleans), `ingredients` (`LineDraft[]`), `steps` (`StepDraft[]`), `new_ingredients` (`id → name`). An absent list is empty. `recipeOf(draft)` (in `lists.ts`) gives the core's `RecipeDraft` (the empty draft's defaults under the wizard's keys): the one conversion the next change needs. Entries are stored as they are answered, so one may be **incomplete** (a line with no group in a grouped list, a step with only its group): the list screen shows and blocks it, as `isDone` blocks a wrong field. The stored format keeps `v: 1`: a shell draft has no list keys and loads the same.

## Pure rules of the lists (`src/lib/add-content/lists.ts`)

Browser-safe and pure, never mutating, each unit-tested:

- `entryFieldsOf(listField, entry, grouped)`: the fields asked for one entry, in catalogue order. Lines: `ingredient`, `quantity`, `unit` **only if the entry has a quantity** (the import refuses a unit without one), `note`, `group` **only if grouped**; steps: `group` only if grouped, `text`. In a grouped list `group` is returned as required: **all or none** per list, as `docs/content.md` says; the all-or-none rule is therefore a rule of completeness, not a second check.
- `entryProblem(list, entry, grouped, choices, newIngredients)`: the first field of the entry that is missing or wrong, with the **core's** Italian error (`checkAnswer`; the options of `unit` are the units of the database, those of `ingredient` the existing ingredients plus the registered new ones), or `undefined`. It is the one definition of "entry complete", used by `isDone`, the list screen and (next change) the server.
- `listProblem(list, draft, choices)`: why a list screen is not done (the core's "Questa risposta è obbligatoria." with no entry, "Completa le voci segnate." with an incomplete one), or `undefined`; `isDone` is `listProblem` being `undefined`. As in `isDone`, `choices` is optional: without it (the choice page's resume) the options of a source are not checked.
- `setEntryValue`, `removeEntry`, `moveEntry`, `setGrouped`: draft in, new draft out. `setEntryValue` works on entry `number` (existing, or `length + 1` to start one; any other number is refused), drops `unit` when the quantity goes, and never leaves an empty entry. `setGrouped(…, false)` removes the groups already typed in that list so a later "Sì" does not bring back invisible text; `true` leaves the entries to be completed.
- Ingredients: `resolveIngredient(text, choices)` and `registerIngredient`/`pruneNewIngredients`, `pendingOf(draft, choices)` (below).

## One field at a time: how a list is written

Interaction proposed (one question per screen, one field at a time, as in the shell) and why:

- The **list screen** is the hub: it shows what is written (a numbered list is readable and checkable at a glance), and from it everything starts and ends. Putting add, edit, remove and reorder in one place keeps each entry screen identical to a shell question; a single big form per entry would break "one field at a time with its hint" and would be hard on a 360 px screen.
- **Add**: "Aggiungi un ingrediente" opens the first field of entry `length + 1`. Each "Avanti" stores the answer and opens the next field; after the last field the person is back on the list screen, which is where "Aggiungi un altro" and "Avanti" are. One extra tap per entry, and nobody is ever stuck in a loop.
- **Edit**: "Modifica" opens the entry's first field with its answers; "Avanti" goes through the fields (an optional one is passed with "Salta"). Changing only the last field of a five-field line takes a few taps; accepted (editing is rare, a quick-jump would add a control to every screen).
- **Remove**: "Togli" asks "Sì, togli" / "Annulla" in place (a tap on a phone must not lose a long step). **Reorder**: "Su" and "Giù" swap with the neighbour, disabled at the ends. It is cheap because `moveEntry` is a pure function and the list screen already has the buttons; no drag and drop (touch and keyboard problems, new dependency or much code).
- **Back**: "Precedente" on an entry screen steps back through its fields and, on the first, returns to the list screen. As everywhere, a valid answer is kept and a wrong one dropped; a blank first answer of a new entry creates nothing, which is how a person abandons it.
- Because every answer is stored when the person moves, the entry exists from its first answer, a reload restores it, and the list screen can show it as "Da completare: <question>" with a link "Completa" to the first field that is wrong. "Avanti" on the list screen with no entry gives the core's "Questa risposta è obbligatoria."; with an incomplete entry "Completa le voci segnate."; neither moves.
- **No progress bar on an entry screen** (the number of fields changes as the person answers: `unit`, `group`); a line above the question names the entry ("Ingrediente 2", "Passaggio 1"), and the page's kind line reads "Nuova ricetta". The list and the groups screens count as questions in the shell's "Domanda N di M".
- **Layout**: a single column in the shared `.page` column, no column rule of its own. Entry controls are buttons at least as large as the shell's and wrap on 360 px; entry text wraps (`overflow-wrap: anywhere`, `pre-wrap` for a step), so nothing overflows at 360 or 1280 px.

## Addresses of the entries

```
/aggiungi/ricetta/ingredients                  list screen (a normal screen)
/aggiungi/ricetta/ingredients/2/quantity       field "quantity" of entry 2
/aggiungi/ricetta/steps/1/text
```

`/aggiungi/<kind>/<list>/<number>/<field>`: route directory `[kind=addKind]/[step]/[entry=entryNumber]/[field]/`, a matcher `entryNumber` (a positive whole number without leading zero, up to 3 digits), and `addEntryPath(kind, list, number, field)` in `urls.ts`; no path is written by hand. Numbers are 1-based, the person's count. The entry is in the URL for the same reasons as the screen (Back, reload, a server-rendered page).

The server's `load` answers 404 when the kind has no such list, the step is not a list, or the field is not a key of that list's entry fields; it knows no draft, so it serves any `number` and any asked-or-not field with an empty draft, exactly like a shell screen. The **client guard** does the rest: `WizardState.redirectTarget(step, choices, entry?)` returns, for an entry address the draft does not reach, the list screen (when the list itself is reachable) or `firstOpen` (when it is not). An entry address is reachable when: the list screen is reachable, `number` is at most `length + 1`, the field is one `entryFieldsOf` asks for that entry, and every earlier field of the entry is done. It is pure (`entryReachable` in `flow.ts`, with `entryScreen` and `entryStep` for next and previous inside an entry) and tested.

The step page stays as it is for the flow's screens; the entry page is a second page that builds the entry screen, renders it through `screenComponents.field`, and maps `onleave` to the entry's next or previous address or the list screen.

## Answer logic (`wizard.ts`) for entries

`FieldScreen` reads and leaves through two functions that become scope-aware instead of the screen reading `draft[field.key]` itself:

- `readInput(screen, input, choices)`: `readAnswer` for ordinary fields; for the line's `ingredient` the name resolution below.
- `submit(screen, draft, input, choices, direction)`: unchanged contract (`next` refuses a wrong input, `back` keeps a valid one and drops a wrong one, a blank optional removes the value). When `screen.entry` is set the value is written with `setEntryValue`, and for the ingredient also registered. `inputOf(screen, draft, choices)` is the input a screen opens with (for an entry, the entry's value; for the ingredient, its **name**).
- `submitGroups(list, draft, answer, direction)`: `next` without an answer gives "Scegli una risposta."; a changed answer goes through `setGrouped`.
- `progress` counts every screen but the summary.
- `summaryRows(flow, draft, choices)` gives, in flow order, one item per question screen: a row `{ screen, label, text }` for `field` and `groups` ("Sì"/"No"), and `{ screen, label, entries }` for a list, each entry `{ number, group?, text, isNew, screen }` with `text` as the recipe page writes a line (`formatQuantity` and `unitText` of `recipe-view.ts` on the **typed** quantity, not rounded: the person must see what was typed). Quantity comma, unit plural above 1 when it has one.

## The ingredient of a line, and pending ingredients

The `ingredient` field is a `choice` with the source `ingredients`. On the entry screen it is a **text input with a `<datalist>`** of the database's ingredient names (not the shell's `<select>`): the person types or picks; hundreds of ingredients are easier by typing, and it is the only way to name one that does not exist, which is what "lets a line name an ingredient that does not exist yet" needs. The browser's own suggestions are the only search.

`resolveIngredient(text, choices)`:

1. `id = idFromName(text)`. No id: the error "Il nome non dà un id: usa almeno una lettera o una cifra." (the sentence the check and the terminal write, in `labels.ts` for the browser; the two server copies are left alone).
2. An existing ingredient whose id, or whose name's id, is `id`: the line holds **that ingredient's id**; nothing is registered (`addNewIngredient` would return the same id and `pendingIngredients` never lists an existing one; the wizard simply does not register).
3. Otherwise a **new** ingredient: `addNewIngredient` (the core) on a copy of the recipe registers `id → name` in `new_ingredients`, the line holds `id`.

A live note under the input (`role="status"`, as the error is `role="alert"`) says `"Peperoncino" non è tra gli ingredienti: sarà creato dopo la ricetta.` while the typed name is new; the list screen and the summary mark the line "Nuovo". `pruneNewIngredients` drops, at each entry change, registrations no line uses (renaming a line from a new name to an existing one leaves nothing behind); `pendingOf(draft, choices)` is `pendingIngredients(recipeOf(draft), existing ids, [])`.

The risk of a typo creating an unwanted new ingredient ("Pomodroi") is accepted and made visible: the live note, the mark on the list screen, the summary's list of new ingredients; the person can go back to the line. A line never creates anything.

`group` is a text input with a `<datalist>` of the groups already used in that list, so a group is typed the same way twice (a group is exact text, `Impasto` ≠ `impasto`).

## The summary (the last screen of this change)

The recipe `riepilogo` stays the last screen of the recipe path and still has **no save form**. It shows the field rows and the two groups answers as rows with "Modifica", and for each list a heading (the catalogue's question) with a "Modifica" link to the list screen and the entries as a readable ordered list: its text, its group when grouped, a mark on a new ingredient, and a "Modifica" link to **that entry's first screen**; an empty list shows `—`. Under the ingredients a line `Ingredienti nuovi da creare dopo la ricetta: …` when `pendingOf` is not empty. The shell's note about ingredients and steps is replaced by "Il salvataggio della ricetta non è ancora disponibile.". `fixable(field)` already links an error whose field is `ingredients` or `steps` to the list screen, which now exists: `finish` gets it for free.

## What is left for `add-site-wizard-finish` (the hook)

- The recipe summary's **save form** and action: a server `parseRecipeDraft` (the shell's `parseIngredientDraft` is the model) validating **every list entry and `new_ingredients` on the server** with `entryProblem` and the database's options (the browser's checks are not trusted), then `checkAddition`.
- The **creation of the pending ingredients**, one at a time after the recipe (`pendingOf` gives them in order of first use; the ingredient flow asks the fields), their drafts passed to `checkAddition`, then `save` (ingredients first, the recipe last).
- Errors of a recipe (links to `ingredients`/`steps` already work), discarding the draft on success, the redirect to the recipe, the photo hint, and removing the "not yet available" note.

The stored draft already holds everything it needs: the recipe's answers, the lists, the groups answers and `new_ingredients`.

## Seams touched (small changes to the shell)

- `flow.ts`: two new `Screen` members, an optional `entry` on `field`, `flowOf` maps a `list` field to two screens, two cases in `isDone`; new `entryScreen`, `entryStep`, `entryReachable`.
- `screens.ts`: `ScreenProps.progress` becomes optional (an entry screen has none) and `onchange?(draft)` is added: the list screen changes the draft (remove, move) without leaving; the page implements it with `wizard.move`. The map gets `groups` and `list`.
- `wizard.ts`: `readInput` and `inputOf` next to `readAnswer` and `toInput`, `submit` scope-aware, `submitGroups`, `progress` and `summaryRows` as above.
- `draft-store.ts`: `sanitizeDraft` also reads the two booleans, the lists (entry by entry, with the entry's own fields and `checkAnswer` without the options of a source) and `new_ingredients` (an id that is not the id of its name is dropped); an entry with no valid field and a `unit` without a `quantity` are dropped. `rightType` is shared with the server as today.
- `wizard-state.svelte.ts` and the wizard layout: `redirectTarget` takes the entry part of the address.
- `FieldScreen.svelte`: reads and leaves through the scope-aware functions, hides the progress line when there is none, and shows the text-with-suggestions input for `ingredient` and `group`. Its first-screen "Precedente" link stays for the flow's first screen only.
- `SummaryScreen.svelte`: the lists, the groups rows, the new note.
- `labels.ts`, `urls.ts`, `params.ts`: texts, `addEntryPath`, `entryNumber`.

The terminal flow, the core, the check and `save` are not touched.

## Security

- **Untrusted input** is the same as in the shell: the address (matchers plus the `load` check), the stored draft (re-read through `sanitizeDraft`), texts shown only as text (no `{@html}`; a group or step text is plain text with `white-space: pre-wrap`). Entry texts reach the server only in `finish`'s form, where `finish` must re-validate them (above).
- Nothing is written by this change: no `node:fs` under `src/routes/aggiungi/` or `src/lib/add-content/` (the shell's test covers the new files too); the write pages stay always available (the shell's accepted risk).
- Hosting is not decided: the lists use only the choices the shell already loads (`readChoices`), so nothing here depends on where the content lives. One write seam (`save`), no new write code, ADR 0002 as is. No ADR: the decisions are technical or the human's, recorded here.

## Tests

- **Unit** (Vitest, node), almost everything: `lists.ts` (fields of an entry with and without quantity and grouping, problems, set/remove/move/groups, the ingredient resolution, prune, `recipeOf`, `pendingOf` with the core's pending rules), `flow` (new screens and ids, `isDone`, `firstOpen` and `reachable` across the lists, `entryScreen`, `entryStep`, `entryReachable`), `wizard` (`submit` with an entry and the ingredient, `submitGroups`, `progress`, `summaryRows`), `draft-store` (lists, groups, `new_ingredients`, damaged and hostile values), `wizard-state` (`redirectTarget` for entries), `urls`/`params`. Each component rendered on the server (`svelte/server`) for what it shows: groups screen, list screen (empty, entries, grouped, incomplete, new mark, confirmation state, disabled ends), the entry variants of `FieldScreen` (datalist, live note, no progress, entry label), the summary. The map keys equal the screen types; the step page renders every screen of both flows with an empty draft.
- **e2e** (HTTP only, as the shell: no browser exists), only what the server decides: the screens `lines_grouped`, `ingredients`, `steps_grouped`, `steps` answer 200 with their question; an entry screen answers 200 and the ingredient's datalist holds the database's ingredients; the 404s of the entry address; the recipe summary still has no save form; the shell's expectations that counted 11 questions now say 15.
- **Manual** (`docs/manual-steps.md`, "Aggiungi"): what needs a browser: the groups question and both answers, writing a line and a step through their screens, Back and forward inside an entry, editing, removing with its confirmation, moving up and down, an incomplete entry blocking "Avanti", a new ingredient marked on the line and in the summary, the draft restored after a reload and after a closed tab, an entry address typed by hand being replaced, the datalist suggestions, the look at 360 and 1280 px. Browser e2e is the roadmap idea "Browser e2e tests".

## Runtime dependencies

None. `<datalist>`, radio inputs and the rest are the platform's. A browser without datalist support shows no suggestions; typing the full name still resolves.

## Decisions to know

- **Groups question before each list, as a screen of its own**, required with no default: the all-or-none rule needs an explicit answer, and a screen of its own keeps `FieldScreen` free of yes/no.
- **The list screen is a hub, entries are one-field screens with their own addresses**: no new mechanism, each screen a shell question, Back and reload as in the shell. The cost (an extra tap after each entry) buys the same behaviour on 360 and 1280 px.
- **Entries are stored as answered, may be incomplete**: one rule (`entryProblem`) decides "complete" for the screen, the guard and, later, the server; no second "work in progress" state in the draft.
- **A name, not a `<select>`, for the ingredient**, with the new-ingredient marking: it is the only way a line can name an ingredient that does not exist yet.
- **`recipeOf` and `pendingOf` are the hand-over to `finish`**; the draft format needs no change there.
- **Groups wording lives in `labels.ts`**, not in the core catalogue: the catalogue stays untouched; the terminal keeps its own wording (aligning them is not this change).
