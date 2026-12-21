## MODIFIED Requirements

### Requirement: Flow of screens
A flow SHALL be an ordered list of screens, each with an id and a type, built by `flowOf(kind, draft)` from the field catalogue in its order: a `field` screen per field that is not a `list`, in the place of each `list` field a `groups` screen then a `list` screen, then, only when the draft has a pending new ingredient, the `create` screen `new_ingredients`, and last `riepilogo` (`summary`). Question and hint are the catalogue's, not copied.

#### Scenario: Ingredient flow
- **WHEN** `flowOf('ingredient')` is read
- **THEN** its screen ids are `name`, `category`, `cost`, `diet`, `description`, `months`, `origin`, `allergens`, `riepilogo`, the first eight of type `field` and the last of type `summary`

#### Scenario: Recipe flow
- **WHEN** `flowOf('recipe')` is read with an empty draft
- **THEN** its screen ids are `title`, `index_title`, `description`, `servings`, `prep_minutes`, `cook_minutes`, `difficulty`, `course`, `source`, `notes`, `tools`, `lines_grouped`, `ingredients`, `steps_grouped`, `steps`, `riepilogo`, of the types `field` (the first eleven), `groups`, `list`, `groups`, `list` and `summary`

#### Scenario: Recipe flow with a new ingredient
- **WHEN** `flowOf('recipe', draft)` is read with a line `{ingredient: 'peperoncino'}` and `new_ingredients: {peperoncino: 'Peperoncino'}`, and again with `new_ingredients: {}` or with the registration used by no line
- **THEN** the first has `new_ingredients` of type `create` between `steps` and `riepilogo` (17 screens), the others have no such screen (16)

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
- **WHEN** the ingredient draft is empty, then has `name: 'Aglio'` and `category: 'verdura'`, then is complete (`cost` and `diet` too), with `verdura` among the categories
- **THEN** `firstOpen` is `name`, then `cost`, then `riepilogo`; `reachable` is true for `name` only, then for `name`, `category` and `cost`, then for every screen

#### Scenario: Value outside the choices
- **WHEN** the draft has `category: 'carne'` and the categories are `verdura` only
- **THEN** `isDone` is false for `category` and `firstOpen` is `category`

#### Scenario: The summary waits for the new ingredients
- **WHEN** a recipe draft complete up to `steps` has a line `{ingredient: 'peperoncino'}` registered as new, with no answers for it, and then `ingredient_drafts: {peperoncino: {category: 'verdura', cost: 'low', diet: 'vegan'}}`
- **THEN** `firstOpen` is `new_ingredients` and `reachable` of `riepilogo` is false, then `firstOpen` is `riepilogo`

### Requirement: Screen types extend the flow
Every screen type SHALL have exactly one component, found through one map from type to component that is typed so that a type without a component is a type error, and the step page SHALL render a screen only through that map. The types are `field`, `summary`, `groups`, `list` and `create`; a later change adds a type by adding a member of the screen type, a case in `isDone` and an entry in the map.

#### Scenario: Every type has a component
- **WHEN** the map and the screen types are read
- **THEN** the map has exactly the keys `field`, `summary`, `groups`, `list` and `create`, each a component, and `npm run check` fails if a type is added without an entry

#### Scenario: Every screen renders
- **WHEN** the step page renders each screen of both flows with an empty draft, and the `create` screen with one pending ingredient, and the options of the database
- **THEN** each shows its question or heading as `h1` and no screen is missing a component

### Requirement: A stored draft is not trusted
A draft read from the browser's storage SHALL keep only values of the right type that pass `checkAnswer`: the keys of the kind's catalogue and, for a recipe, `lines_grouped`, `steps_grouped`, the list entries field by field, `new_ingredients` and the answers of `ingredient_drafts` of registered ids, all within the limits. Invalid JSON, another version or a missing slot give an empty draft; a storage that throws SHALL NOT break the wizard, which then keeps the draft in memory only.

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

### Requirement: Ingredient save
The summary of an ingredient SHALL have a form with the draft in one hidden field and the button "Salva l'ingrediente". The server action SHALL treat the draft as untrusted: keep only the ingredient catalogue's keys, run `checkAnswer` on each value with the options of the database, run `checkAddition` and then `save`, and on success redirect (303) to the new ingredient's page. It SHALL write nothing when any step fails.

#### Scenario: Saved
- **WHEN** a complete ingredient draft `{name: 'Zenzero', category: 'verdura', cost: 'low', diet: 'vegan'}` is posted to the action `?/save` of `/aggiungi/ingrediente/riepilogo`
- **THEN** the answer is 303 to `/ingredienti/zenzero`, `ingredients/zenzero.yaml` exists in the (temporary) content folder with the text of `ingredientToYaml`, and `GET /ingredienti/zenzero` answers 200

#### Scenario: Same id again
- **WHEN** the same draft is posted a second time
- **THEN** the answer is a failure with the error `L'id "zenzero" esiste già: scegli un altro nome.` for the field `name`, and the content folder is unchanged

#### Scenario: Draft not valid
- **WHEN** a draft with `cost: 'free'`, one with a missing `name` and one that is not JSON are posted
- **THEN** each answer is HTTP 400 with Italian errors per field (or one general error for the last), and no file is written

#### Scenario: Wrong place
- **WHEN** the action `?/save` is posted at `/aggiungi/ricetta/name` and at `/aggiungi/ingrediente/name`
- **THEN** both answer HTTP 404 and nothing is written

### Requirement: Errors link to the screen
The summary SHALL show the errors of a refused save in Italian, above the form and in a `role="alert"` region under the heading "L'ingrediente non è stato salvato:" or "La ricetta non è stata salvata:", each error whose screen exists with a link "Correggi" to it (to the entry's own screen when the error names one), and the import's own errors as `formatErrors` prints them. The stored draft SHALL be discarded only when the save succeeded.

#### Scenario: Error with a link
- **WHEN** the ingredient summary is rendered with the failure `{ errors: [{ field: 'name', message: 'L\'id "zenzero" esiste già: scegli un altro nome.' }] }`
- **THEN** the message is in a `role="alert"` region with a link "Correggi" to `/aggiungi/ingrediente/name`; an error with no field has the message and no link

#### Scenario: Error of an entry
- **WHEN** the recipe summary is rendered with the errors `{ field: 'ingredients', entry: { number: 2, field: 'unit' }, message: 'Ingrediente 2: "kg" non è tra le scelte possibili.' }`, `{ field: 'new_ingredients', entry: { number: 1, field: 'category' }, message: '…' }` and `{ field: 'title', message: '…' }`
- **THEN** the heading is "La ricetta non è stata salvata:" and the links "Correggi" go to `/aggiungi/ricetta/ingredients/2/unit`, `/aggiungi/ricetta/new_ingredients/1/category` and `/aggiungi/ricetta/title`

#### Scenario: Draft kept on failure (manual)
- **WHEN** a recipe whose title exists is saved, then the tab is reloaded
- **THEN** the answers are still there; after a title that does not exist is saved the page shows the recipe and `/aggiungi` offers no "Riprendi" for the recipe; manual step in `docs/manual-steps.md`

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
The recipe summary SHALL show each list under the catalogue's question, with a link "Modifica" to its list screen and its entries as an ordered readable list, each entry with its text, its group when grouped, the mark "Nuovo" on a line whose ingredient is new, and a link "Modifica" to its first screen; an empty list shows `—`. It SHALL also show each new ingredient to create with its answers and a link "Modifica" to its first screen.

#### Scenario: Lists
- **WHEN** the recipe summary is rendered with the ingredient Farina and the unit `g`, `lines_grouped: false`, the lines `{ingredient: 'farina', quantity: 200, unit: 'g'}` and `{ingredient: 'peperoncino'}` (new, described as `category: 'verdura'`, `cost: 'low'`, `diet: 'vegan'`), `steps_grouped: true` and the steps `{group: 'Impasto', text: 'Mescola.'}`
- **THEN** it shows "Ingredienti?" with "200 g Farina" and "Peperoncino" (marked "Nuovo"), "Passaggi?" with "Mescola." under "Impasto", the new ingredient "Peperoncino" with its answers (category "Verdura", cost "Costo basso", diet "Vegano"), and the links "Modifica" to `/aggiungi/ricetta/ingredients`, `/aggiungi/ricetta/ingredients/1/ingredient`, `/aggiungi/ricetta/ingredients/2/ingredient`, `/aggiungi/ricetta/steps`, `/aggiungi/ricetta/steps/1/group` and `/aggiungi/ricetta/new_ingredients/1/category`

#### Scenario: Nothing written
- **WHEN** the recipe summary is rendered with no list entries
- **THEN** both lists show `—` with their link, and there is nothing about new ingredients

#### Scenario: Linked errors (checked on the render)
- **WHEN** the recipe summary is rendered with an error whose field is `ingredients`
- **THEN** the message has a link "Correggi" to `/aggiungi/ricetta/ingredients`

## ADDED Requirements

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

### Requirement: Recipe save
The summary of a recipe SHALL have a form with the draft in one hidden field and the button "Salva la ricetta". The server action SHALL run `parseRecipeDraft`, then `checkAddition` with the recipe and the drafts of its pending ingredients, then `save` (new ingredients first, the recipe last), and on success redirect (303) to the new recipe's page; it SHALL write nothing when any step fails, leave the files uncommitted, and refuse an id that exists.

#### Scenario: Recipe with existing ingredients
- **WHEN** a complete recipe draft whose lines all name ingredients of the database is posted to `?/save` of `/aggiungi/ricetta/riepilogo`
- **THEN** the answer is 303 to `/ricette/<id>`, `recipes/<id>.yaml` exists in the (temporary) content folder with the text of `recipeToYaml`, no other file is written, and `GET /ricette/<id>` answers 200

#### Scenario: One and two new ingredients
- **WHEN** a complete draft with the new ingredient `peperoncino` (with its answers) is posted, and another with `peperoncino` and `zenzero`
- **THEN** each answers 303 to the recipe, the files of the new ingredients and the recipe exist with the texts of `ingredientToYaml` (name from `new_ingredients`) and `recipeToYaml`, the ingredients were written before the recipe, and the pages of the recipe and the new ingredients answer 200

#### Scenario: Id that exists
- **WHEN** the same recipe is posted a second time, and a draft whose new ingredient already exists in the database
- **THEN** the first is a failure with `L'id "<id>" esiste già: scegli un altro nome.` for the field `title`; the second saves the recipe with the existing ingredient and writes no file for it; the content folder is otherwise unchanged

#### Scenario: Import refuses
- **WHEN** a recipe draft passes `parseRecipeDraft` but its files fail `checkAddition` (the check says so)
- **THEN** the answer is HTTP 422 with the errors and the folder is unchanged; if the import itself fails after writing, `save` removes its files and the answer is HTTP 500 with the errors

#### Scenario: Wrong place
- **WHEN** the action `?/save` is posted at `/aggiungi/ricetta/title` and at `/aggiungi/piatto/riepilogo`
- **THEN** both answer HTTP 404 and nothing is written

### Requirement: The recipe draft is validated again on the server
The server SHALL keep only the catalogue's keys of the posted recipe draft, each of the right type and passing `checkAnswer` with the database's options; require both groups answers; check every list entry with `entryProblem`; accept a new ingredient only if its id is the id of its name, and each pending one only with its required answers valid. It SHALL refuse an invalid draft with Italian errors and write nothing.

#### Scenario: Tampered lists
- **WHEN** drafts are posted that, each from a valid one, change: line 2 to `{ingredient: 'aglio', unit: 'g'}` (unit without quantity), line 2 to a unit `zzz`, line 1 to an ingredient neither in the database nor registered, a group on the first line only of a grouped list, `lines_grouped` removed, a step with no text, an empty `steps`
- **THEN** each answers HTTP 400 with an Italian error for that entry or field, for entries prefixed by its name ("Ingrediente 2: …") and with its `entry` set, and no file is written

#### Scenario: Tampered new ingredients
- **WHEN** drafts are posted that change `new_ingredients` to `{peperoncino: 'Zenzero'}`, drop `ingredient_drafts`, give `peperoncino` the `category: 'zzz'`, or remove its `cost`
- **THEN** the first answers 400 "La bozza inviata non è valida.", the others answer 400 with errors for `new_ingredients` and the entry position and field of that ingredient, and no file is written

#### Scenario: Not a draft
- **WHEN** a text that is not JSON, `[]`, `null` and an object with `__proto__` keys are posted
- **THEN** each answers HTTP 400 with "La bozza inviata non è valida." or the errors of the missing answers, and no file is written

### Requirement: Limits on the draft
A list SHALL have at most 100 entries and a text value at most 5000 characters. The wizard SHALL refuse an over-long text with an Italian error and add no entry beyond the limit, the stored draft SHALL drop what is over, and the server SHALL refuse a draft that is over.

#### Scenario: Wizard
- **WHEN** `readAnswer` is given a text of 5001 characters for a `longtext` field, and `setEntryValue` starts entry 101 of a list that has 100
- **THEN** the first gives an Italian error and the second leaves the draft unchanged

#### Scenario: Server
- **WHEN** a draft with 101 steps, and one with a step text of 5001 characters, are posted
- **THEN** each answers HTTP 400 with an Italian error and no file is written

### Requirement: Photo hint
The recipe summary SHALL say where to drop a photo after saving: for the recipe and for each new ingredient, the file `<folder>/<id>.<ext>` with `<folder>` the configured photos inbox plus `recipes` or `ingredients` (`data/photos/recipes` by default) and `<ext>` one of `jpg`, `jpeg`, `png`, `webp`. Nothing is copied or checked, and the folder is computed by the one helper `save` also uses.

#### Scenario: The hint
- **WHEN** the recipe summary is rendered for the title "Torta al limone" and the new ingredient "Peperoncino", with the inbox `data/photos`
- **THEN** it names `data/photos/recipes/torta-al-limone` and `data/photos/ingredients/peperoncino` with the extensions, and `photoFolderOf('data/photos', 'recipe')` is `data/photos/recipes`, the value `save` returns as `photoFolder`

#### Scenario: Look and phone (manual)
- **WHEN** the new-ingredients screen and the recipe summary with errors and the hint are opened at 360 and at 1280 pixels wide
- **THEN** nothing overflows and the buttons are easy to tap; manual step in `docs/manual-steps.md`

## REMOVED Requirements

### Requirement: Summary screen
**Reason**: replaced by "Summary of the answers": the recipe summary now holds the save form, so the scenario "Recipe summary has no save" is no longer true.
**Migration**: none; the rows and the groups answers are scenarios of the new requirement.
