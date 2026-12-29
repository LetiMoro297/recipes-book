# site-add-wizard Specification

## Purpose
Defines the guided add of content on the site, under `/aggiungi`: the choice page (recipe or ingredient), the wizard mechanism (one question per screen, hints, back and next, errors, progress), the groups question and the list screens (ingredient lines and steps), the draft kept in the browser until the end, the summary, and the save to the database.
## Requirements
### Requirement: Flow of screens
A flow SHALL be an ordered list of screens, each with an id and a type, built by `flowOf(kind, draft)` from the field catalogue in its order: a `field` screen per field that is not a `list`, in the place of each `list` field a `groups` screen then a `list` screen, then, only when the draft has a pending new ingredient, the `create` screen `new_ingredients`, and last `riepilogo` (`summary`). Question and hint are the catalogue's, not copied.

#### Scenario: Ingredient flow
- **WHEN** `flowOf('ingredient')` is read
- **THEN** its screen ids are `name`, `category`, `cost`, `diet`, `description`, `months`, `origin`, `allergens`, `riepilogo`, the first eight of type `field` and the last of type `summary`

#### Scenario: Recipe flow
- **WHEN** `flowOf('recipe')` is read with an empty draft
- **THEN** its screen ids are `title`, `index_title`, `description`, `servings`, `prep_minutes`, `cook_minutes`, `difficulty`, `course`, `source`, `link`, `notes`, `tools`, `lines_grouped`, `ingredients`, `steps_grouped`, `steps`, `riepilogo`, of the types `field` (the first twelve), `groups`, `list`, `groups`, `list` and `summary`

#### Scenario: Recipe flow with a new ingredient
- **WHEN** `flowOf('recipe', draft)` is read with a line `{ingredient: 'peperoncino'}` and `new_ingredients: {peperoncino: 'Peperoncino'}`, and again with `new_ingredients: {}` or with the registration used by no line
- **THEN** the first has `new_ingredients` of type `create` between `steps` and `riepilogo` (18 screens), the others have no such screen (17)

#### Scenario: Same questions as the catalogue
- **WHEN** the `field` screens of both flows and the `list` screens of the recipe flow are compared with `recipeFields` and `ingredientFields`
- **THEN** each screen's `field` is the very catalogue entry of its key, with no question or hint written in the wizard code

#### Scenario: Done and reachable across the lists
- **WHEN** `isDone`, `firstOpen` and `reachable` are asked on a recipe draft complete up to `tools`, with `farina` among the ingredients: (a) with nothing else, (b) with `lines_grouped: true` and the line `{ingredient: 'farina'}`, (c) with that line given `group: 'Impasto'`
- **THEN** `firstOpen` is `lines_grouped`, `ingredients` and `steps_grouped`; `isDone` of `ingredients` is false, false and true; `reachable` of `steps` is false in all three

### Requirement: Navigation through the flow
The flow module SHALL give pure functions: `nextScreen` and `previousScreen` (`undefined` at the ends), `isDone`, `reachable` and `firstOpen`. A `field` screen is done when `checkAnswer` finds no error in the draft's value with the options of the field or its source (a blank optional one is done); a `create` screen when every pending ingredient is described; a `summary` screen is always done; a screen is reachable when every screen before it is done.

#### Scenario: Next and previous
- **WHEN** `nextScreen` and `previousScreen` are asked on the ingredient flow for `name`, `allergens` and `riepilogo`
- **THEN** `nextScreen` gives `category`, `riepilogo` and `undefined`; `previousScreen` gives `undefined`, `origin` and `allergens`

#### Scenario: Reachable and first open
- **WHEN** the ingredient draft is empty, then has `name: 'Aglio'` and `category: 'verdura'`, then is complete (`cost`, `diet` and `allergens: ['none']` too), with `verdura` among the categories
- **THEN** `firstOpen` is `name`, then `cost`, then `riepilogo`; `reachable` is true for `name` only, then for `name`, `category` and `cost`, then for every screen

#### Scenario: Value outside the choices
- **WHEN** the draft has `category: 'carne'` and the categories are `verdura` only
- **THEN** `isDone` is false for `category` and `firstOpen` is `category`

#### Scenario: The summary waits for the new ingredients
- **WHEN** a recipe draft complete up to `steps` has a line `{ingredient: 'peperoncino'}` registered as new, with no answers for it, and then `ingredient_drafts: {peperoncino: {category: 'verdura', cost: 'low', diet: 'vegan', allergens: ['none']}}`
- **THEN** `firstOpen` is `new_ingredients` and `reachable` of `riepilogo` is false, then `firstOpen` is `riepilogo`

### Requirement: Screen types extend the flow
Every screen type SHALL have exactly one component, found through one map from type to component that is typed so that a type without a component is a type error, and the step page SHALL render a screen only through that map. The types are `field`, `summary`, `groups`, `list` and `create`; a later change adds a type by adding a member of the screen type, a case in `isDone` and an entry in the map.

#### Scenario: Every type has a component
- **WHEN** the map and the screen types are read
- **THEN** the map has exactly the keys `field`, `summary`, `groups`, `list` and `create`, each a component, and `npm run check` fails if a type is added without an entry

#### Scenario: Every screen renders
- **WHEN** the step page renders each screen of both flows with an empty draft, and the `create` screen with one pending ingredient, and the options of the database
- **THEN** each shows its question or heading as `h1` and no screen is missing a component

### Requirement: Routes of the flow
`/aggiungi/<kind>` (kind `ricetta` or `ingrediente`) SHALL redirect with status 307 to the first screen of its flow, `/aggiungi/<kind>/<screen>` SHALL serve that screen, and an unknown kind or an unknown screen SHALL be a 404 like any other page. Every screen of a kind SHALL get its choices from the database through `readChoices`, loaded once for the kind, plus the draft's new entries (capability `list-entries`).

#### Scenario: Redirect and screens
- **WHEN** `GET /aggiungi/ricetta` (no redirect followed), `GET /aggiungi/ricetta/title`, `GET /aggiungi/ingrediente/riepilogo`, `GET /aggiungi/ricetta/nope` and `GET /aggiungi/piatto/title` are requested
- **THEN** the answers are 307 with `Location: /aggiungi/ricetta/title`, 200, 200, 404 and 404

#### Scenario: Options from the database
- **WHEN** the content has the courses `primo` and `dolce` and `GET /aggiungi/ricetta/course` is requested
- **THEN** the HTML has the two options with their names and values, and none of any other course

#### Scenario: A new entry of the draft
- **WHEN** the screen `course` is shown for a draft with the new course "Contorno"
- **THEN** it offers "Contorno" after the database's courses

### Requirement: One question per screen
A `field` screen SHALL show the question as its only `h1`, the hint under it, one input for its kind, a line "Domanda N di M" with a `<progress>`, and "Precedente" and "Avanti" ("Salta" while an optional answer is blank). The page `<title>` is the question followed by " – Ricettario collaborativo". Fields of entries and of new entries (capability `list-entries`) have no progress line; a new entry's text screens keep the address, title and flow position of their question.

#### Scenario: A text screen
- **WHEN** the screen `title` of the recipe is rendered with an empty draft
- **THEN** the `h1` is "Titolo?", the hint is the catalogue's, there is a text input, the progress line reads "Domanda 1 di 16", and the buttons are "Precedente" and "Avanti"

#### Scenario: An optional screen
- **WHEN** the screen `cook_minutes` is rendered with no answer, and again with the answer `20`
- **THEN** the forward button reads "Salta" the first time and "Avanti" the second

#### Scenario: Look and phone (manual)
- **WHEN** a screen is opened at 360 and at 1280 pixels wide
- **THEN** it reads as part of the paper cookbook (palette of `src/app.css`, serif headings), the input and buttons are easy to tap, and nothing overflows; manual step in `docs/manual-steps.md`

#### Scenario: A new entry's text screen
- **WHEN** "Altro…" is chosen on `course`
- **THEN** the `h1` is "Nome della nuova portata?", there is no progress line, and the address and page title are those of "Portata?"

### Requirement: Inputs by kind
`text` SHALL be a one-line input, `longtext` a textarea, `integer` and `number` a text input with a numeric `inputmode` (never `type="number"`), `choice` a `<select>` of the options of `choicesOf`, and `choices` an ordered list of the values picked, each removable, with a `<select>` of the values not yet picked. An empty list SHALL still offer "Altro…".

#### Scenario: Choice
- **WHEN** the screen `course` is rendered with the courses `primo` and `dolce`
- **THEN** it has one `<select>` whose options are "Primo" and "Dolce" with their ids as values, then "Altro…"

#### Scenario: Several choices in order
- **WHEN** the screen `origin` is rendered with the draft `['IT', 'FR']`
- **THEN** the picked list shows "Italia" then "Francia", each with a remove button, and the `<select>` offers neither of the two but every other country

#### Scenario: Numbers
- **WHEN** the screens `servings` and `prep_minutes` are rendered
- **THEN** each input is `type="text"` with `inputmode="numeric"`

#### Scenario: No options
- **WHEN** the screen `category` is rendered with no categories
- **THEN** its `<select>` offers "Altro…" and no category

### Requirement: Answers read with the core's rules
An input SHALL become a draft value through `readAnswer` (`src/lib/add-content/wizard.ts`): `parseAnswer` for typed text, then `checkAnswer` with the options of the field or its source (a typed `choice` is checked against the database's options too); an array input is checked as it is. The Italian errors SHALL be the core's; the wizard writes none.

#### Scenario: Typed values
- **WHEN** `readAnswer` gets `4` for `servings`, `0,5` for `quantity`, `' '` for the optional `notes` and `' '` for the required `title`
- **THEN** the results are 4, 0.5, undefined and the error "Questa risposta è obbligatoria."

#### Scenario: Choice outside the options
- **WHEN** `readAnswer` gets `kg` for `unit` with the units `g` and `spicchio`, and `['IT', 'ZZ']` for `origin`
- **THEN** the results are the errors `"kg" non è tra le scelte possibili.` and `"ZZ" non è tra le scelte possibili.`

### Requirement: A wrong answer is shown and blocks next
The error of the current input SHALL be shown under it at once, as the person types or chooses (not before the person has touched the input, or pressed "Avanti"), in a paragraph with `role="alert"`, with `aria-invalid="true"` on the input, and "Avanti" SHALL NOT move to the next screen while the answer is wrong; the draft is not changed.

#### Scenario: Next refused (checked on the function)
- **WHEN** `submit` is called for `servings` with the input `abc` and the direction next, on a draft with `servings: 4`
- **THEN** the result has the error "Scrivi un numero intero da 1 a 30." and the draft still has `servings: 4`

#### Scenario: Error shown
- **WHEN** the screen `servings` is rendered with the error "Scrivi un numero intero da 1 a 30." and the input `abc`
- **THEN** the HTML has that text in a `role="alert"` paragraph and the input has `aria-invalid="true"`; with no error, neither is present

#### Scenario: Typing (manual)
- **WHEN** `abc` is typed in "Per quante persone?" and then "Avanti" is pressed
- **THEN** the error appears while typing, "Avanti" stays on the same screen and the focus stays in the input; correcting the value to `4` clears the error and "Avanti" goes on; manual step in `docs/manual-steps.md`

### Requirement: Optional answers can be skipped
A blank answer to an optional field SHALL be accepted, SHALL remove any earlier value of that field from the draft and SHALL let the person go on ("Salta"). A blank answer to a required field is the error "Questa risposta è obbligatoria.".

#### Scenario: Skip
- **WHEN** `submit` is called next for `cook_minutes` with a blank input on a draft with `cook_minutes: 20`, and for `course` with a blank input
- **THEN** the first result has no error and a draft without `cook_minutes`; the second has the error "Questa risposta è obbligatoria."

### Requirement: Back keeps the answers
"Precedente" SHALL move to the previous screen, except on a new entry's text screens (capability `list-entries`), where it returns to the name or the question. The answer typed on the screen being left is kept when valid and dropped when wrong (the earlier value stays); the previous screen shows its answer.

#### Scenario: Back with a valid and with a wrong answer
- **WHEN** `submit` is called back for `servings` with `6` on a draft with `servings: 4`, and then called back with `abc` on the draft it returned
- **THEN** the first result has no error and `servings: 6`; the second has no error and keeps `servings: 6`; neither refuses the move

#### Scenario: Back and forward (manual)
- **WHEN** three screens are answered, "Precedente" is pressed twice and "Avanti" twice
- **THEN** each screen shows the answer given; the browser's Back moves between the same screens; manual step in `docs/manual-steps.md`

#### Scenario: Back from a new entry
- **WHEN** "Precedente" is pressed on the name screen of a new course
- **THEN** the course screen is shown again, not the screen before it

### Requirement: Progress
The progress of a screen SHALL count the question screens (every screen but `riepilogo`, the groups and list screens included): the position of the screen and the total, shown as "Domanda N di M".

#### Scenario: Counts
- **WHEN** the progress of `name`, `allergens` of the ingredient flow and `tools`, `ingredients` and `steps` of the recipe flow is computed
- **THEN** it is 1 of 8, 8 of 8, 12 of 16, 14 of 16 and 16 of 16

### Requirement: Draft in the browser
The draft SHALL be held in the browser in `localStorage`, one slot per kind (`ricettario:aggiungi:ricetta` and `ricettario:aggiungi:ingrediente`), as JSON with a version, written at every move between screens and read when a screen of the flow is opened. Nothing about the draft SHALL be sent to the server before the final save.

#### Scenario: Store round trip (fake storage)
- **WHEN** `saveDraft` stores a recipe draft with `title: 'Torta'` and `servings: 6`, then `loadDraft` and `hasDraft` are called, then `discardDraft`
- **THEN** `loadDraft` returns an equal draft, `hasDraft` is true and then false, and only the key of the recipe was written

#### Scenario: Nothing sent before the end
- **WHEN** the routes and components of the flow are read
- **THEN** the only request that carries a draft is the form of the summary screen; the screens fetch nothing and have no action of their own

#### Scenario: Reload and closed tab (manual)
- **WHEN** three screens of a recipe are answered, the page is reloaded, then the tab is closed and the site is opened again at `/aggiungi`
- **THEN** after the reload the screen shows the earlier answers; the choice page offers "Riprendi" and "Ricomincia"; manual step in `docs/manual-steps.md`

### Requirement: A stored draft is not trusted
A draft read from the browser's storage SHALL keep only well-typed values that pass `checkAnswer`: the kind's catalogue keys, the well-formed `new_entries` and, for a recipe, `lines_grouped`, `steps_grouped`, list entries field by field, `new_ingredients` and `ingredient_drafts` of registered ids, all within the limits. Invalid JSON, another version or a missing slot give an empty draft; a storage that throws SHALL NOT break the wizard, which then keeps the draft in memory.

#### Scenario: Damaged slot
- **WHEN** the stored value is `{`, `{"v":2,"draft":{}}`, `{"v":1,"draft":{"servings":"x","title":"Torta","extra":1,"prep_minutes":-1}}` and storage whose `getItem` throws
- **THEN** `loadDraft` returns an empty draft for the first, second and fourth, and `{ title: 'Torta' }` for the third, and never throws

#### Scenario: Damaged lists
- **WHEN** a stored recipe draft has `lines_grouped: 'yes'`, `steps_grouped: true`, `ingredients: [{ingredient: 'aglio', quantity: 2, unit: 'spicchio'}, {quantity: -1}, {unit: 'g'}, 7, {ingredient: 'sale', extra: 1}]`, `steps: [{text: 'Mescola.'}, {}]` and `new_ingredients: {peperoncino: 'Peperoncino', altro: 'Sale', x: 3}`
- **THEN** `loadDraft` returns `steps_grouped: true`, the lines `{ingredient: 'aglio', quantity: 2, unit: 'spicchio'}` and `{ingredient: 'sale'}`, the step `{text: 'Mescola.'}` and `new_ingredients: {peperoncino: 'Peperoncino'}`, without `lines_grouped`: an entry with no valid field and a unit without a quantity are dropped, and so is a new ingredient whose id is not the id of its name

#### Scenario: Damaged ingredient drafts
- **WHEN** a stored recipe draft has `new_ingredients: {peperoncino: 'Peperoncino'}` and `ingredient_drafts: {peperoncino: {category: 'verdura', cost: 'free', diet: 'vegan', extra: 1, name: 'Altro'}, aglio: {category: 'verdura'}, x: 3}`
- **THEN** `loadDraft` returns `ingredient_drafts: {peperoncino: {category: 'verdura', diet: 'vegan'}}`: the wrong value, the unknown key, the `name`, the id that is not registered and the non-object are dropped

#### Scenario: Over the limits
- **WHEN** a stored recipe draft has 101 steps `{text: 'x'}` and a step whose text has 5001 characters
- **THEN** `loadDraft` returns at most 100 steps and none with that text

#### Scenario: Lists stored and restored
- **WHEN** a draft with two lines, two steps, both groups answers, a new ingredient and its answers is stored with `saveDraft` and loaded again with `loadDraft`
- **THEN** the loaded draft equals it

#### Scenario: New entries kept
- **WHEN** a stored ingredient draft has `category: 'spezie'` and `new_entries: {categories: {spezie: {name: 'Spezie'}}}`
- **THEN** `loadDraft` returns both

### Requirement: Resume or restart
On the choice page a kind that has a stored draft SHALL show "Riprendi" (to the first screen not done of that draft) and "Ricomincia" (discards it, then opens the first screen) instead of its plain link; a kind with no draft keeps the plain link. Opening a screen directly with a draft that does not reach it SHALL replace the address with the first screen not done.

#### Scenario: Choice page with a draft (checked on the logic)
- **WHEN** the resume target is computed for a stored recipe draft with the answers up to `servings` and for no draft
- **THEN** the target is `/aggiungi/ricetta/prep_minutes` and none

#### Scenario: Screen out of order (manual)
- **WHEN** with an empty draft `/aggiungi/ricetta/servings` is typed in the address bar
- **THEN** the page ends up on `/aggiungi/ricetta/title` and Back does not return to the typed address; manual step in `docs/manual-steps.md`

### Requirement: Errors link to the screen
The summary SHALL show the errors of a refused save in Italian, above the form and in a `role="alert"` region under the heading "L'ingrediente non è stato salvato:" or "La ricetta non è stata salvata:", each error whose screen exists with a link "Correggi" to it (to the entry's own screen when the error names one). The stored draft SHALL be discarded only when the save succeeded.

#### Scenario: Error with a link
- **WHEN** the ingredient summary is rendered with the failure `{ errors: [{ field: 'name', message: 'L\'id "zenzero" esiste già: scegli un altro nome.' }] }`
- **THEN** the message is in a `role="alert"` region with a link "Correggi" to `/aggiungi/ingrediente/name`; an error with no field has the message and no link

#### Scenario: Error of an entry
- **WHEN** the recipe summary is rendered with the errors `{ field: 'ingredients', entry: { number: 2, field: 'unit' }, message: 'Ingrediente 2: "kg" non è tra le scelte possibili.' }`, `{ field: 'new_ingredients', entry: { number: 1, field: 'category' }, message: '…' }` and `{ field: 'title', message: '…' }`
- **THEN** the heading is "La ricetta non è stata salvata:" and the links "Correggi" go to `/aggiungi/ricetta/ingredients/2/unit`, `/aggiungi/ricetta/new_ingredients/1/category` and `/aggiungi/ricetta/title`

#### Scenario: Draft kept on failure (manual)
- **WHEN** a complete recipe is saved, the refusal is shown and the tab is reloaded
- **THEN** the answers are still there, and `/aggiungi` offers "Riprendi" for the recipe; manual step in `docs/manual-steps.md`

### Requirement: One write seam
The pages of the flow, adding or editing, SHALL write nothing themselves: the action of the summary writes only through the save of `content-add-save` for an addition, and of `recipe-edit` or `ingredient-edit` for an edit. No module under `src/routes/` or `src/lib/add-content/` writes a file or a row of the database.

#### Scenario: No file writes
- **WHEN** the source files under `src/routes/` and `src/lib/add-content/` are read
- **THEN** none imports `node:fs` or `fs`, and none inserts, updates or deletes in the database; checked in a unit test

### Requirement: Texts defined once
The Italian texts of the flow that are not the catalogue's ("Aggiungi", "Cosa vuoi aggiungere?", "Una ricetta", "Un ingrediente", "Precedente", "Avanti", "Salta", "Modifica", "Correggi", "Riprendi", "Ricomincia", "Salva l'ingrediente", the progress line and the notes) SHALL be defined once in `src/lib/labels.ts`.

#### Scenario: One definition
- **WHEN** `src/lib/labels.ts` and the components of the flow are read
- **THEN** the texts are defined in `src/lib/labels.ts` and written in no component

### Requirement: Groups question
The recipe flow SHALL ask, right before each list, whether that list has groups: a screen of type `groups` (ids `lines_grouped` before the ingredients and `steps_grouped` before the steps), with the question and hint of `labels.ts`, the answers "Sì" and "No" and none preselected, stored in the draft as a boolean. A person SHALL NOT go on without answering.

#### Scenario: The question
- **WHEN** the screen `lines_grouped` is rendered with an empty draft
- **THEN** the `h1` is "Vuoi dividere gli ingredienti in gruppi?", the hint is `Ad esempio "Impasto" e "Crema". Se scegli sì, ogni ingrediente avrà un gruppo.`, there are two radio inputs "Sì" and "No" and none is checked, the progress line reads "Domanda 13 di 16", and the buttons are "Precedente" and "Avanti"; the same for `steps_grouped` with "Vuoi dividere i passaggi in gruppi?" and "Domanda 15 di 16"

#### Scenario: No answer blocks next
- **WHEN** `submitGroups` is called next for `lines_grouped` with no answer on a draft with `title: 'Torta'`
- **THEN** the result has the error "Scegli una risposta." and the draft is unchanged; called back with no answer it moves on and changes nothing

#### Scenario: Saved as a boolean
- **WHEN** `submitGroups` is called next for `steps_grouped` with the answer `yes`, and then for `lines_grouped` with `no`
- **THEN** the draft has `steps_grouped: true` and `lines_grouped: false`

#### Scenario: Stopping the groups removes them
- **WHEN** `lines_grouped` goes from true to false on a draft with the lines `{ingredient: 'farina', group: 'Impasto'}` and `{ingredient: 'uovo', group: 'Crema'}`, and the steps have a group `Cottura`
- **THEN** the lines are `{ingredient: 'farina'}` and `{ingredient: 'uovo'}` and the steps keep their group

#### Scenario: Starting groups leaves the entries to complete
- **WHEN** `lines_grouped` goes from false to true on a draft with the line `{ingredient: 'farina'}`
- **THEN** the line is unchanged and the `ingredients` screen is not done (its first problem is the field `group`)

### Requirement: List screen
A screen of type `list` (ids `ingredients` and `steps`) SHALL show the question as its `h1` and the hint, the entries as an ordered list in order with their text (and group when the list is grouped), for each entry "Modifica", "Su", "Giù" and "Togli", a link "Aggiungi un ingrediente" or "Aggiungi un passaggio" to the first screen of the next new entry, and "Precedente" and "Avanti". An empty list SHALL say "Nessun ingrediente ancora." or "Nessun passaggio ancora.".

#### Scenario: Lines
- **WHEN** `ingredients` is rendered with the units `g` and `spicchio` (plural `spicchi`), the ingredients Farina, Aglio and Uova, and the lines `{ingredient: 'farina', quantity: 200, unit: 'g', note: 'setacciata'}`, `{ingredient: 'aglio', quantity: 2, unit: 'spicchio'}`, `{ingredient: 'uova', quantity: 0.5}` and `{ingredient: 'sale'}` (not an ingredient of the database, registered as new)
- **THEN** the ordered list reads "200 g Farina, setacciata", "2 spicchi Aglio", "0,5 Uova" and "Sale"; the last carries the mark "Nuovo"; each has the four actions; "Aggiungi un ingrediente" links to `/aggiungi/ricetta/ingredients/5/ingredient`

#### Scenario: Empty list
- **WHEN** `ingredients` and `steps` are rendered with no entry
- **THEN** they say "Nessun ingrediente ancora." and "Nessun passaggio ancora.", the ordered list is absent and the add links go to `/aggiungi/ricetta/ingredients/1/ingredient` and `/aggiungi/ricetta/steps/1/text`

#### Scenario: Grouped steps
- **WHEN** `steps` is rendered with `steps_grouped: true` and the steps `{group: 'Impasto', text: 'Mescola.'}` and `{group: 'Cottura', text: 'Inforna.'}`
- **THEN** each entry shows its group and its text, and the add link goes to `/aggiungi/ricetta/steps/3/group`

#### Scenario: Ends and confirmation
- **WHEN** the list has three entries, and again with the removal of entry 2 waiting for a confirmation
- **THEN** "Su" is disabled on the first entry and "Giù" on the last; in the second case entry 2 shows "Sì, togli" and "Annulla" instead of "Togli", and the others are unchanged

#### Scenario: Next is refused (checked on the function)
- **WHEN** the list problem is asked for `ingredients` with no entry, and with a line `{ingredient: 'farina'}` in a grouped list
- **THEN** the results are the error "Questa risposta è obbligatoria." and the error "Completa le voci segnate."

#### Scenario: An incomplete entry
- **WHEN** `ingredients` is rendered with `lines_grouped: true` and the line `{ingredient: 'farina'}`
- **THEN** the entry shows "Da completare: Gruppo?" and a link "Completa" to `/aggiungi/ricetta/ingredients/1/group`, and the forward button reads "Avanti"

#### Scenario: Look and phone (manual)
- **WHEN** a list screen with several long entries is opened at 360 and at 1280 pixels wide, and "Togli", "Su" and "Giù" are used
- **THEN** it reads as part of the paper cookbook, the buttons are easy to tap, long text wraps and nothing overflows; manual step in `docs/manual-steps.md`

### Requirement: Entry screens
Adding or editing an entry SHALL be a run of `field` screens, one per field of the entry in the catalogue's order (`lineFields`, `stepFields`), with the core's question and hint, the buttons and errors of the shell, no progress bar, and above the question a line naming the entry ("Ingrediente 2", "Passaggio 1"). "Avanti" after the last field and "Precedente" on the first SHALL return to the list screen. Every move SHALL store the answer, so an entry exists from its first answer.

#### Scenario: A line, field by field
- **WHEN** `submit` is called next for `ingredient` with `aglio`, then `quantity` with `2`, `unit` with `spicchio`, `note` with a blank, on the entry 1 of a draft with `lines_grouped: false`, the known ingredient `aglio` and the unit `spicchio`
- **THEN** the draft ends with `ingredients: [{ingredient: 'aglio', quantity: 2, unit: 'spicchio'}]`, and `entryStep` gives `quantity`, `unit`, `note`, then the list screen

#### Scenario: A screen of an entry
- **WHEN** the field `quantity` of entry 2 of the ingredients is rendered
- **THEN** the `h1` is "Quanto?", the hint is the catalogue's, the line above reads "Ingrediente 2", there is no progress line, the input is `type="text"` with `inputmode="decimal"`, and the buttons are "Precedente" and "Salta"

#### Scenario: Back keeps a valid answer
- **WHEN** `submit` is called back for `quantity` of entry 1 with `3` on a line `{ingredient: 'aglio', quantity: 2}`, then back for `note` with a blank
- **THEN** the line has `quantity: 3`, and neither call refuses the move

#### Scenario: Abandoning a new entry
- **WHEN** `submit` is called back for the first field of entry 3 of a list with two entries, with a blank input
- **THEN** the draft is unchanged: no third entry exists

#### Scenario: A wrong answer blocks next
- **WHEN** `submit` is called next for `quantity` with `1/2`
- **THEN** the error is "Scrivi un numero maggiore di 0, con il punto o la virgola (0,5, non 1/2)." and the draft is unchanged

#### Scenario: Clicking through (manual)
- **WHEN** a line and a step are written through their screens, then "Precedente" and "Avanti" are used inside an entry, and the browser's Back
- **THEN** each screen shows the answer given, and Back moves between the same screens; manual step in `docs/manual-steps.md`

### Requirement: Unit only with a quantity
The `unit` field of a line SHALL be asked only when the line has a quantity, and removing the quantity SHALL remove the unit, because the import refuses a unit without a quantity.

#### Scenario: Unit skipped
- **WHEN** `entryFieldsOf` is read for lines `{ingredient: 'sale'}` and `{ingredient: 'farina', quantity: 200}`, and `entryStep` is asked after `quantity` of the first
- **THEN** the fields are `ingredient`, `quantity`, `note` for the first and `ingredient`, `quantity`, `unit`, `note` for the second, and the step after `quantity` of the first is `note`

#### Scenario: Quantity cleared
- **WHEN** `submit` is called next for `quantity` with a blank on the line `{ingredient: 'farina', quantity: 200, unit: 'g'}`
- **THEN** the line is `{ingredient: 'farina'}`

### Requirement: Groups on every entry or none
In a grouped list the `group` field SHALL be asked for every entry, SHALL be required, and an entry without it SHALL be incomplete; in a list that is not grouped it SHALL NOT be asked. A line's group is asked last and a step's first.

#### Scenario: Fields of an entry
- **WHEN** `entryFieldsOf` is read for a line and for a step in a grouped list and in a list that is not
- **THEN** the lines have `ingredient`, `quantity`, `note`, `group` (with `group` required) and `ingredient`, `quantity`, `note`; the steps have `group`, `text` (with `group` required) and `text`

#### Scenario: Missing group
- **WHEN** `entryProblem` is asked for the step `{text: 'Mescola.'}` in a grouped list and for `{group: '  ', text: 'Mescola.'}`
- **THEN** both give the field `group` with the error "Questa risposta è obbligatoria."; in a list that is not grouped the first has no problem

#### Scenario: Group suggestions (manual)
- **WHEN** a second step is written in a grouped list whose first step has the group `Impasto`
- **THEN** the group input suggests `Impasto`; manual step in `docs/manual-steps.md`

### Requirement: Add, edit, remove and reorder entries
Setting an answer of entry N, removing entry N and moving entry N one place up or down SHALL be pure functions that never mutate their input; an answer on entry `length + 1` starts an entry, any other number outside the list is refused. "Togli" SHALL ask for a confirmation before removing.

#### Scenario: Add and edit
- **WHEN** `setEntryValue` sets `quantity: 3` on entry 2 of two lines, then `ingredient: 'sale'` on entry 3, then a value on entry 5
- **THEN** the second line has `quantity: 3` and the other keys it had, a third line `{ingredient: 'sale'}` exists, entry 5 is refused and the first draft is unchanged

#### Scenario: Remove and move
- **WHEN** entries `a`, `b`, `c` have `b` removed, then `c` moved up, then `a` moved up
- **THEN** the order is `a`, `c`, then `c`, `a`, and moving the first up or the last down changes nothing

#### Scenario: Remove, move and edit in the browser (manual)
- **WHEN** the person removes an entry (cancelling once, confirming once), moves two entries and edits one from the list screen
- **THEN** the list shows each change at once and a reload shows them again; manual step in `docs/manual-steps.md`

### Requirement: Ingredient of a line
The ingredient of a line SHALL be typed as a name, the ingredients not deleted offered as suggestions. A name whose id is one of them SHALL give its id. Any other name that gives an id, a deleted ingredient's included, SHALL be registered as a new ingredient (`addNewIngredient`), the line saying it is new; a name with no id SHALL be an error. A registration no line uses SHALL be dropped. The line SHALL NOT create the ingredient. An edit keeping a deleted ingredient follows `ingredient-delete`.

#### Scenario: An existing ingredient
- **WHEN** `submit` is called next for `ingredient` of entry 1 with `aglio`, and with `  Aglio `, the database having the ingredient Aglio (`aglio`)
- **THEN** both give the line `{ingredient: 'aglio'}` and `new_ingredients` stays absent or empty

#### Scenario: A new ingredient
- **WHEN** `submit` is called next for `ingredient` of entry 1 with `Peperoncino`, and `pendingOf` is read
- **THEN** the draft has the line `{ingredient: 'peperoncino'}` and `new_ingredients: {peperoncino: 'Peperoncino'}`, `pendingOf` gives `[{id: 'peperoncino', name: 'Peperoncino'}]`, and the screen's live note reads `"Peperoncino" non è tra gli ingredienti: sarà creato dopo la ricetta.`

#### Scenario: Used twice
- **WHEN** two lines are given the name `Peperoncino`
- **THEN** `new_ingredients` has one entry and `pendingOf` lists it once

#### Scenario: A name with no id
- **WHEN** `readInput` gets `???` for the ingredient
- **THEN** the error is "Il nome non dà un id: usa almeno una lettera o una cifra." and a blank gives "Questa risposta è obbligatoria."

#### Scenario: Renamed
- **WHEN** the line with the new `peperoncino` is edited to `Aglio`
- **THEN** `new_ingredients` no longer has `peperoncino` and `pendingOf` is empty

#### Scenario: The input
- **WHEN** the field `ingredient` of entry 1 is rendered with the ingredients Aglio and Farina and the line `{ingredient: 'aglio'}`
- **THEN** it has a text input holding "Aglio" and a `<datalist>` with the options "Aglio" and "Farina"

#### Scenario: Suggestions from the database (HTTP)
- **WHEN** `GET /aggiungi/ricetta/ingredients/1/ingredient` is requested for a database with the ingredient Aglio
- **THEN** the HTML has the `<datalist>` with "Aglio"

#### Scenario: Old name of a kept ingredient
- **WHEN** in an edit keeping the deleted `pomodoro`, last named "Pomodorino", "Pomodoro" is typed on a line
- **THEN** the error is `L'id "pomodoro" esiste già: scegli un altro nome.`

### Requirement: Entry addresses
The server SHALL answer 404 for an entry address of a kind with no such list, of a step that is neither a list nor `new_ingredients`, of a field that is not an entry field of that step, or with a number that is not a positive whole number; any other SHALL be served like a screen. The browser SHALL replace an address the draft does not reach with the list or hub screen, or with the first screen not done when that screen is not reached.

#### Scenario: Statuses
- **WHEN** `GET` is requested for `/aggiungi/ricetta/ingredients`, `/aggiungi/ricetta/steps/3/text`, `/aggiungi/ricetta/lines_grouped`, `/aggiungi/ricetta/new_ingredients`, `/aggiungi/ricetta/new_ingredients/2/cost`, `/aggiungi/ingrediente/ingredients/1/ingredient`, `/aggiungi/ricetta/title/1/ingredient`, `/aggiungi/ricetta/ingredients/1/nope`, `/aggiungi/ricetta/new_ingredients/1/name`, `/aggiungi/ricetta/ingredients/0/ingredient` and `/aggiungi/ricetta/ingredients/x/ingredient`
- **THEN** the answers are 200 for the first five and 404 for each of the other six

#### Scenario: Reach (checked on the logic)
- **WHEN** `redirectTarget` is asked for `ingredients/1/ingredient` with an empty draft; for `ingredients/3/ingredient` and for `ingredients/1/unit` with a draft complete up to `lines_grouped: false` and the line `{ingredient: 'aglio'}` (`aglio` among the ingredients); and for `ingredients/1/unit` with the line `{ingredient: 'aglio', quantity: 2}`
- **THEN** the targets are `/aggiungi/ricetta/title`, `/aggiungi/ricetta/ingredients`, `/aggiungi/ricetta/ingredients` and none

#### Scenario: Reach of a new ingredient
- **WHEN** `redirectTarget` is asked for `new_ingredients/1/cost` and for `new_ingredients/2/category` with a draft complete up to `steps` whose only pending ingredient is `peperoncino` with `ingredient_drafts: {peperoncino: {category: 'verdura'}}`, and for `new_ingredients/1/cost` with an empty `ingredient_drafts`
- **THEN** the targets are none, `/aggiungi/ricetta/new_ingredients` and `/aggiungi/ricetta/new_ingredients`

#### Scenario: Typed address (manual)
- **WHEN** with an empty draft `/aggiungi/ricetta/ingredients/1/ingredient` is typed in the address bar
- **THEN** the page ends on `/aggiungi/ricetta/title` and Back does not return to the typed address; manual step in `docs/manual-steps.md`

### Requirement: Lists in the summary
The recipe summary SHALL show each list under the catalogue's question as an ordered readable list (each entry's text, its group when grouped, "Nuovo" on a line whose ingredient is new; `—` when empty), and each new ingredient to create with its answers. Every section of a summary SHALL have exactly one link "Modifica", to its screen (the list screen, or the hub of the new ingredients), and no entry SHALL have a link of its own.

#### Scenario: Lists
- **WHEN** the recipe summary is rendered with the ingredient Farina and the unit `g`, `lines_grouped: false`, the lines `{ingredient: 'farina', quantity: 200, unit: 'g'}` and `{ingredient: 'peperoncino'}` (new, described as `category: 'verdura'`, `cost: 'low'`, `diet: 'vegan'`), `steps_grouped: true` and the steps `{group: 'Impasto', text: 'Mescola.'}`
- **THEN** it shows "Ingredienti?" with "200 g Farina" and "Peperoncino" (marked "Nuovo"), "Passaggi?" with "Mescola." under "Impasto", the new ingredient "Peperoncino" with its answers (category "Verdura", cost "Costo basso", diet "Vegano"), and the links "Modifica" to `/aggiungi/ricetta/ingredients`, `/aggiungi/ricetta/steps` and `/aggiungi/ricetta/new_ingredients`

#### Scenario: One link per section
- **WHEN** the recipe summary of the previous scenario is rendered, and the ingredient summary of an empty draft
- **THEN** the first has 17 links "Modifica" and the second 8, one for each section and each to a different `/aggiungi/<kind>/<screen>`, and none to an entry address

#### Scenario: Nothing written
- **WHEN** the recipe summary is rendered with no list entries
- **THEN** both lists show `—` with their link, and there is nothing about new ingredients

#### Scenario: Linked errors (checked on the render)
- **WHEN** the recipe summary is rendered with an error whose field is `ingredients`
- **THEN** the message has a link "Correggi" to `/aggiungi/ricetta/ingredients`

#### Scenario: Changing a row from the summary (manual)
- **WHEN** "Modifica" of the ingredients, of the steps and of the new ingredients is followed from the summary
- **THEN** the list screens offer to edit, add and remove rows and the hub offers each new ingredient; manual step in `docs/manual-steps.md`

### Requirement: Summary of the answers
The `riepilogo` screen SHALL list, for every question screen that is not a list, its label and the answer written in Italian (the name of a chosen option, "Sì" or "No" for a groups answer, `—` for a skipped one) with a link "Modifica" to that screen. In the recipe flow it SHALL also show the lists and the new ingredients with their answers and hold the save form; in the ingredient flow it holds the save form.

#### Scenario: Rows
- **WHEN** `summaryRows` is computed for an ingredient draft with `name: 'Aglio'`, `category: 'verdura'` (name "Verdura"), `cost: 'low'`, `diet: 'vegan'`
- **THEN** the first rows read "Nome?" "Aglio", "Categoria?" "Verdura", "Costo?" "Costo basso", "Dieta?" "Vegano" and the rest "—", each with a link to `/aggiungi/ingrediente/<screen>`

#### Scenario: Groups answers
- **WHEN** `summaryRows` is computed for a recipe draft with `lines_grouped: false` and no `steps_grouped`
- **THEN** the rows "Vuoi dividere gli ingredienti in gruppi?" "No" and "Vuoi dividere i passaggi in gruppi?" "—" come in flow order, after "Strumenti?" and around the two lists, with links to `/aggiungi/ricetta/lines_grouped` and `/aggiungi/ricetta/steps_grouped`

#### Scenario: Recipe summary has the form
- **WHEN** `GET /aggiungi/ricetta/riepilogo` is requested
- **THEN** the HTML has a form with the action `?/save` and the field `draft`, the button "Salva la ricetta", and no note that the recipe cannot be saved

### Requirement: Created ingredients screen
The `create` screen SHALL show the pending new ingredients in order of first use, each with its name, "Fatto" or "Da completare: <question>", and a link to its first screen ("Crea" when not started, "Modifica" otherwise), the first not done being the main action. "Avanti" SHALL be refused with "Completa gli ingredienti segnati." while one is not done; "Precedente" goes to the steps.

#### Scenario: Two pending ingredients
- **WHEN** `new_ingredients` is rendered for a draft whose lines use the new `peperoncino` and `zenzero` (in that order), the first described and the second not started
- **THEN** it lists "Peperoncino" as "Fatto" with "Modifica" to `/aggiungi/ricetta/new_ingredients/1/category` and "Zenzero" as "Da completare: Categoria?" with "Crea" to `/aggiungi/ricetta/new_ingredients/2/category`, the second being the main action, and "Avanti" is refused with "Completa gli ingredienti segnati."

#### Scenario: All described
- **WHEN** both ingredients are described
- **THEN** "Avanti" goes to `riepilogo` and both read "Fatto"

### Requirement: Entry screens of a created ingredient
A created ingredient SHALL be described one field at a time, with the ingredient catalogue's question, hint and checks for every field except `name`, at `/aggiungi/ricetta/new_ingredients/<number>/<field>` (`number`: its position among the pending ingredients). The answers SHALL be kept by id in `ingredient_drafts`, and dropped when no line uses the ingredient. The screen names the ingredient, has no progress line, and after the last field returns to the hub.

#### Scenario: Fields and order
- **WHEN** the entry screens of the first pending ingredient `peperoncino` (name "Peperoncino") are built and rendered
- **THEN** they are `category`, `cost`, `diet`, `description`, `months`, `origin`, `allergens` with the catalogue's questions, the line above the question reads "Ingrediente nuovo: Peperoncino", there is no progress line, and `entryStep` after `allergens` is the hub

#### Scenario: Answers kept by id
- **WHEN** `submit` is called next for `cost` of position 1 with `Costo basso` chosen, then a line is added before it so that `peperoncino` becomes position 2, and `inputOf` is asked for `cost` of position 2
- **THEN** the draft holds `ingredient_drafts: {peperoncino: {cost: 'low'}}` and the input is the same value

#### Scenario: Registration dropped
- **WHEN** the only line naming `peperoncino` is removed from a draft that has answers for it
- **THEN** `new_ingredients` and `ingredient_drafts` hold nothing of `peperoncino`

### Requirement: The recipe draft is validated again on the server
The server parser of the untrusted recipe draft SHALL keep only the catalogue's keys and `new_entries`, each value well typed and passing `checkAnswer`; a course, category, unit or tool id is accepted only if in the database or in `new_entries`. It requires both groups answers, checks list entries with `entryProblem`, accepts a new ingredient only if its id is its name's and a pending one only with valid required answers. It SHALL answer an invalid draft with Italian errors and never throw.

#### Scenario: Tampered lists
- **WHEN** the parser gets drafts that, each from a valid one, change: line 2 to `{ingredient: 'aglio', unit: 'g'}` (unit without quantity), line 2 to a unit `zzz`, line 1 to an ingredient neither in the database nor registered, a group on the first line only of a grouped list, `lines_grouped` removed, a step with no text, an empty `steps`
- **THEN** each is refused with an Italian error for that entry or field, for entries prefixed by its name ("Ingrediente 2: …") and with its `entry` set

#### Scenario: Tampered new ingredients
- **WHEN** the parser gets drafts that change `new_ingredients` to `{peperoncino: 'Zenzero'}`, drop `ingredient_drafts`, give `peperoncino` the `category: 'zzz'`, or remove its `cost`
- **THEN** the first is refused with "La bozza inviata non è valida.", the others with errors for `new_ingredients` and the entry position and field of that ingredient

#### Scenario: Not a draft
- **WHEN** the parser gets a text that is not JSON, `[]`, `null` and an object with `__proto__` keys
- **THEN** each is refused with "La bozza inviata non è valida." or the errors of the missing answers

#### Scenario: New entries read
- **WHEN** the parser gets a draft with `course: 'contorno'`, not in the database, with and without `new_entries: {courses: {contorno: {name: 'Contorno'}}}`
- **THEN** the first is accepted and the second refused with an error on `course`

### Requirement: Limits on the draft
A list SHALL have at most 100 entries and a text value at most 5000 characters. The wizard SHALL refuse an over-long text with an Italian error and add no entry beyond the limit, the stored draft SHALL drop what is over, and the server SHALL refuse a draft that is over.

#### Scenario: Wizard
- **WHEN** `readAnswer` is given a text of 5001 characters for a `longtext` field, and `setEntryValue` starts entry 101 of a list that has 100
- **THEN** the first gives an Italian error and the second leaves the draft unchanged

#### Scenario: Server
- **WHEN** a draft with 101 steps, and one with a step text of 5001 characters, are posted
- **THEN** each answers HTTP 400 with an Italian error and no file is written

### Requirement: Photo section in the summary
The summary SHALL have a section headed "Foto", between the answers and the save form, with one optional file control accepting JPEG, PNG and WebP for the item being added ("Foto della ricetta" or "Foto dell'ingrediente") and, in a recipe, one for each pending new ingredient (`Foto di "<name>"`) in order of first use. It SHALL say that the photo is optional and must be chosen again after a reload. Existing ingredients have no control.

#### Scenario: Recipe with a new ingredient
- **WHEN** the recipe summary is rendered for a draft whose lines use the existing "Farina" and the new "Peperoncino"
- **THEN** under the heading "Foto" there are exactly two file controls, labelled "Foto della ricetta" and `Foto di "Peperoncino"`, each accepting `image/jpeg,image/png,image/webp`, and the page names no `data/photos` folder

#### Scenario: Ingredient alone
- **WHEN** the ingredient summary is rendered
- **THEN** there is exactly one file control, labelled "Foto dell'ingrediente"

### Requirement: Chosen photos kept in memory
A chosen photo SHALL be shown by its file name with a button "Togli" that removes it, and choosing another file SHALL replace it. The choice SHALL survive moving between the screens of the flow and a refused save, and SHALL NOT be written to the browser's storage: a reload or leaving the flow loses it. The photo of a new ingredient that is no longer pending SHALL NOT be sent.

#### Scenario: Kept across screens (checked on the state)
- **WHEN** a photo is chosen for the recipe and one for the pending `peperoncino`, then the draft moves with another title
- **THEN** the wizard state still holds both photos, and the stored slot holds no trace of them

#### Scenario: Ingredient no longer pending
- **WHEN** the only line naming `peperoncino` is removed after its photo was chosen
- **THEN** the photos to send hold only the recipe's

#### Scenario: Discarded after the save
- **WHEN** the save succeeds
- **THEN** the wizard state holds no photo

#### Scenario: Choose, replace, remove (manual)
- **WHEN** a photo is chosen in the summary, "Modifica" is opened and the summary reached again, then another file is chosen, then "Togli" is pressed, then a file is chosen and the page reloaded
- **THEN** the first name is still shown, then the second, then none; after the reload none is shown and the answers are still there; manual step in `docs/manual-steps.md`

#### Scenario: Look and phone (manual)
- **WHEN** the recipe summary with a long file name, two new ingredients and errors is opened at 360 and at 1280 pixels wide
- **THEN** nothing overflows and the controls are easy to tap; manual step in `docs/manual-steps.md`

### Requirement: Title initial on the title screen
Leaving the recipe's `title` screen SHALL store a valid title with its first letter capitalised, with "Avanti" and with "Precedente". Names of ingredients, new ones included, are stored as typed.

#### Scenario: Initial capitalised
- **WHEN** `submit` leaves the title screen with `torta al limone`, forwards and then backwards
- **THEN** both drafts have `title: 'Torta al limone'`

#### Scenario: Ingredient name unchanged
- **WHEN** `submit` leaves the ingredient flow's `name` screen with `aglio Rosso`
- **THEN** the draft has `name: 'aglio Rosso'`

### Requirement: Lower case suggestion on the title screen
When "Avanti" is pressed on a valid title for which the core suggests a lower case one, the wizard SHALL stay on the screen and show the buttons "Usa «<suggested>»" and "Tieni «<kept>»". Each stores its title and moves to the next screen. Changing the input SHALL remove them. It happens at every "Avanti", also for a title confirmed before. "Precedente" does not ask.

#### Scenario: Suggestion shown (manual)
- **WHEN** `torta al Cioccolato` is typed on `/aggiungi/ricetta/title` and "Avanti" is pressed
- **THEN** the screen stays and shows "Usa «Torta al cioccolato»" and "Tieni «Torta al Cioccolato»"; "Usa" moves to the next screen and the summary shows "Torta al cioccolato"

#### Scenario: Proper name kept (manual)
- **WHEN** `torta Sacher` is typed, "Avanti" and then "Tieni «Torta Sacher»" are pressed
- **THEN** the next screen opens and the summary shows "Torta Sacher"

#### Scenario: Input changed (manual)
- **WHEN** the buttons are shown and the title is changed to `Torta al limone`
- **THEN** the buttons disappear and "Avanti" moves to the next screen

#### Scenario: No suggestion (manual)
- **WHEN** `torta al limone` is typed and "Avanti" is pressed
- **THEN** the next screen opens at once and the summary shows "Torta al limone"

### Requirement: Add choice page
The site SHALL serve at `/aggiungi` a page with the title "Aggiungi", one `h1` "Cosa vuoi aggiungere?", a link "Una ricetta" to `/aggiungi/ricetta` and a link "Un ingrediente" to `/aggiungi/ingrediente`, and a line saying an ingredient can also be added alone. It SHALL be rendered by the server and work without JavaScript.

#### Scenario: Page over HTTP
- **WHEN** `GET /aggiungi` is requested
- **THEN** the answer is HTTP 200, the `<title>` is "Aggiungi – Ricettario collaborativo", the page has exactly one `h1` "Cosa vuoi aggiungere?" and exactly two links in `main`: "Una ricetta" with `href="/aggiungi/ricetta"` and "Un ingrediente" with `href="/aggiungi/ingrediente"`

#### Scenario: Notice before starting
- **WHEN** `GET /aggiungi` is requested
- **THEN** `main` has no notice: nothing says that saving is suspended

#### Scenario: Home button leads to it (manual)
- **WHEN** "+ Aggiungi" is clicked on the home
- **THEN** the choice page is shown; checked by the browser tests (`tests/e2e/browser/`)

### Requirement: Save action
The action `?/save` of the `riepilogo` screens SHALL validate the draft again on the server, save it (capability `content-add-save`) and answer 303 to the page of the new recipe or ingredient. A refused draft SHALL answer HTTP 400 with all its errors and write nothing. The draft in the browser SHALL be discarded only after a successful save.

#### Scenario: Recipe saved
- **WHEN** a user with the level `add` posts a complete recipe draft "Torta al limone" to `/aggiungi/ricetta/riepilogo?/save` on the production build
- **THEN** the answer is 303 to `/ricette/torta-al-limone`, which answers HTTP 200

#### Scenario: Ingredient saved
- **WHEN** a complete ingredient draft "Zenzero" is posted to `/aggiungi/ingrediente/riepilogo?/save`
- **THEN** the answer is 303 to `/ingredienti/zenzero`

#### Scenario: Refused
- **WHEN** a draft with the title of an existing recipe, a draft with an unknown course, and the text `{` are posted
- **THEN** each answers HTTP 400 with the Italian errors in the page, the first two with a link "Correggi", and the database is unchanged

#### Scenario: Unknown place
- **WHEN** the action `?/save` is posted at `/aggiungi/piatto/riepilogo` and at `/aggiungi/ricetta/title`
- **THEN** both answer HTTP 404

#### Scenario: From the browser (manual)
- **WHEN** a complete recipe with a new ingredient is saved from the summary
- **THEN** its page opens, and `/aggiungi` offers "Una ricetta" and no "Riprendi"; checked by the browser tests (`tests/e2e/browser/`), which click the buttons

### Requirement: Photos prepared in the browser
A chosen photo, whatever its size, SHALL be turned in the browser, before it is sent, into an upright JPEG of at most 1200 px on the longest side and 400 000 bytes, keeping its proportions, never enlarged, transparent parts white, with no metadata of the original (such as the place). If it is too heavy its quality, then its sides, SHALL be lowered until it fits: weight is never an error.

#### Scenario: Size (checked on the function)
- **WHEN** the target size is computed for 4000×3000, 3000×4000, 1200×900 and 300×200
- **THEN** it is 1200×900, 900×1200, 1200×900 and 300×200

#### Scenario: Heavy photo (checked with a fake encoder)
- **WHEN** the encoder gives more than 400 000 bytes for every quality at 1200 px and less at a smaller size
- **THEN** the result is the first encoding of at most 400 000 bytes, with smaller sides in the same proportions

#### Scenario: File over the upload limit (checked with a fake encoder)
- **WHEN** a file of 20 000 000 bytes is prepared
- **THEN** it is accepted, and the file to send has at most 400 000 bytes

#### Scenario: In real browsers (manual)
- **WHEN** a photo taken in portrait with a phone, with the place recorded, is added from Safari on an iPhone and from Chrome
- **THEN** the page of the recipe shows it upright, and the file served has at most 1200 px, 400 000 bytes and no place; manual step in `docs/manual-steps.md`

### Requirement: Photo being prepared or unreadable
While a photo is being prepared the summary SHALL say "Preparo la foto…" at its control and SHALL NOT let the form be sent. A file that the browser cannot read as an image SHALL show there "Il file non è leggibile. Scegli un'immagine JPEG, PNG o WebP.", and leave the photo chosen before, if any. The last choice for a control SHALL win.

#### Scenario: States (checked on the state and on the render)
- **WHEN** a photo is being prepared, and then its preparation fails
- **THEN** first the text "Preparo la foto…" is shown and the save button is disabled; then the error is shown, the button is enabled and the photo chosen before is kept

#### Scenario: Two quick choices
- **WHEN** a second file is chosen, or "Togli" pressed, while the first is being prepared and the first ends last
- **THEN** the photo kept is the second, or none

### Requirement: Limits of an upload
At most 20 photos SHALL be sent in one save: over that the summary sends nothing and shows "Troppe foto: al massimo 20 per volta.", and the server refuses with HTTP 400 and the same error. A save whose body is over 10 000 000 bytes, counted as they arrive whatever `Content-Length` says, SHALL be refused with HTTP 413: the server receives the body to its end but keeps none of it.

#### Scenario: Number of photos (checked on the function)
- **WHEN** the check gets 20 photos, then 21
- **THEN** the first is accepted and the second gives the error

#### Scenario: Server
- **WHEN** a valid recipe with 21 new ingredients and a photo for each is posted, and then a body of 10 000 001 bytes, to the production build once with `Content-Length` and once chunked without it
- **THEN** the answers are HTTP 400 with that error and HTTP 413 both times, which the client receives with no connection error, and nothing is written

#### Scenario: Body at the limit
- **WHEN** a body of exactly 10 000 000 bytes without `Content-Length` reaches the save action
- **THEN** it is not refused with HTTP 413

#### Scenario: Body cut after the limit
- **WHEN** a body fails while it is read, after more than 10 000 000 bytes have arrived
- **THEN** the answer is HTTP 413 and nothing is written

### Requirement: Save not answered
When no valid answer to a save arrives, or the server cannot read its body, the error SHALL be "L'invio non è riuscito. Controlla la connessione e riprova.". The summary SHALL stay on the page with the answers and the photos kept.

#### Scenario: Body that fails
- **WHEN** the action gets a request whose body fails while it is read
- **THEN** the answer is HTTP 400 with that error and nothing is written

#### Scenario: Server stopped (manual)
- **WHEN** the server is stopped and "Salva la ricetta" is pressed with a photo chosen, then the server is started and it is pressed again
- **THEN** the first shows the error on the summary with the photo still chosen, the second saves the recipe with its photo; manual step in `docs/manual-steps.md`

### Requirement: Limits of the recipe numbers
The wizard and the save SHALL accept at most 30 servings, 2880 preparation minutes and 2880 cooking minutes. The hints of the three questions SHALL state the range.

#### Scenario: Hints
- **WHEN** the screens `servings`, `prep_minutes` and `cook_minutes` are rendered
- **THEN** the hints are "Un numero intero, da 1 a 30.", "Un numero intero, da 0 a 2880." and "Un numero intero, da 0 a 2880. Lascia vuoto se non si cuoce."

#### Scenario: Save over the limits
- **WHEN** drafts with `servings: 31`, `servings: 150`, `servings: 1e20`, `prep_minutes: 2881` or `cook_minutes: 2881` are posted to `/aggiungi/ricetta/riepilogo?/save`
- **THEN** each answers HTTP 400 with the Italian error of that field, never HTTP 500, and nothing is written

#### Scenario: Stored answer over the limits
- **WHEN** `loadDraft` reads a stored recipe draft with `title: 'Torta'` and `servings: 150`
- **THEN** it returns `{ title: 'Torta' }`, so the question is asked again

### Requirement: Nessuno excludes the other choices
On "Allergeni?" the list of picked values SHALL never hold "Nessuno" together with an allergen: picking "Nessuno" replaces the allergens picked, and picking an allergen replaces "Nessuno". The screen has no "Salta": with nothing picked, "Avanti" shows the required-answer error.

#### Scenario: Switching between them
- **WHEN** a person picks "Latte" and "Uova", then "Nessuno", then "Glutine"
- **THEN** the picked list is in turn "Latte" and "Uova", only "Nessuno", only "Glutine"

#### Scenario: Summary
- **WHEN** the answer is "Nessuno"
- **THEN** the summary shows "Nessuno" under "Allergeni?"

#### Scenario: Draft stored before this change
- **WHEN** a stored ingredient draft with every other answer and no `allergens` is resumed
- **THEN** the summary cannot be reached and "Allergeni?" is the first open screen

