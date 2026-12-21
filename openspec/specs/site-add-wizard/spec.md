# site-add-wizard Specification

## Purpose
Defines the guided add of content on the site, under `/aggiungi`: the choice page (recipe or ingredient), the wizard mechanism (one question per screen, hints, back and next, errors, progress), the draft kept in the browser until the end, the summary, and the save of a standalone ingredient through the single write seam.
## Requirements
### Requirement: Choice page
The site SHALL serve at `/aggiungi` a page with the title "Aggiungi", one `h1` "Cosa vuoi aggiungere?", a link "Una ricetta" to `/aggiungi/ricetta` and a link "Un ingrediente" to `/aggiungi/ingrediente`, and a line saying an ingredient can also be added alone. It SHALL be rendered by the server and work without JavaScript.

#### Scenario: Page over HTTP
- **WHEN** `GET /aggiungi` is requested
- **THEN** the answer is HTTP 200, the `<title>` is "Aggiungi – Ricettario collaborativo", the page has exactly one `h1` "Cosa vuoi aggiungere?" and exactly two links in `main`: "Una ricetta" with `href="/aggiungi/ricetta"` and "Un ingrediente" with `href="/aggiungi/ingrediente"`

#### Scenario: Menu entry leads to it (manual)
- **WHEN** ☰ is opened on any page and "Aggiungi" is chosen
- **THEN** the choice page is shown with the drawer closed; manual step in `docs/manual-steps.md`

### Requirement: Write pages always available
The pages of the flow and their save action SHALL answer every request that reaches the site: no localhost check, no login, no token. This is the human's accepted choice; the idea "Share the app with friends through Tailscale" in `docs/roadmap.md` blocks them before the site is opened.

#### Scenario: No guard
- **WHEN** `GET /aggiungi` and `GET /aggiungi/ingrediente/name` are requested with the headers `Host: example.org` and `X-Forwarded-For: 203.0.113.9`
- **THEN** both answer HTTP 200, and the code of the routes and of the action contains no address check and no credential check

### Requirement: Flow of screens
A flow SHALL be an ordered list of screens, each with an id and a type, built by `flowOf(kind)` (`src/lib/add-content/flow.ts`) from the field catalogue in its order: one screen of type `field` per field that is not a `list`, the screen id being the field's key, and last a screen `riepilogo` of type `summary`. Question and hint are the catalogue's, not copied.

#### Scenario: Ingredient flow
- **WHEN** `flowOf('ingredient')` is read
- **THEN** its screen ids are `name`, `category`, `cost`, `diet`, `description`, `months`, `origin`, `allergens`, `riepilogo`, the first eight of type `field` and the last of type `summary`

#### Scenario: Recipe flow
- **WHEN** `flowOf('recipe')` is read
- **THEN** its screen ids are `title`, `index_title`, `description`, `servings`, `prep_minutes`, `cook_minutes`, `difficulty`, `course`, `source`, `notes`, `tools`, `riepilogo`: no screen for `ingredients` or `steps`

#### Scenario: Same questions as the catalogue
- **WHEN** the `field` screens of both flows are compared with `recipeFields` and `ingredientFields`
- **THEN** each screen's `field` is the very catalogue entry of its key, with no question or hint written in the wizard code

### Requirement: Navigation through the flow
The flow module SHALL give pure functions: `nextScreen` and `previousScreen` (`undefined` at the ends), `isDone`, `reachable` and `firstOpen`. A `field` screen is done when `checkAnswer` finds no error in the draft's value with the options of the field or its source (a blank optional one is done); a `summary` screen is always done; a screen is reachable when every screen before it is done.

#### Scenario: Next and previous
- **WHEN** `nextScreen` and `previousScreen` are asked on the ingredient flow for `name`, `allergens` and `riepilogo`
- **THEN** `nextScreen` gives `category`, `riepilogo` and `undefined`; `previousScreen` gives `undefined`, `origin` and `allergens`

#### Scenario: Reachable and first open
- **WHEN** the ingredient draft is empty, then has `name: 'Aglio'` and `category: 'verdura'`, then is complete (`cost` and `diet` too), with `verdura` among the categories
- **THEN** `firstOpen` is `name`, then `cost`, then `riepilogo`; `reachable` is true for `name` only, then for `name`, `category` and `cost`, then for every screen

#### Scenario: Value outside the choices
- **WHEN** the draft has `category: 'carne'` and the categories are `verdura` only
- **THEN** `isDone` is false for `category` and `firstOpen` is `category`

### Requirement: Screen types extend the flow
Every screen type SHALL have exactly one component, found through one map from type to component that is typed so that a type without a component is a type error, and the step page SHALL render a screen only through that map. The types of this change are `field` and `summary`; a later change adds a type by adding a member of the screen type, a case in `isDone` and an entry in the map.

#### Scenario: Every type has a component
- **WHEN** the map and the screen types are read
- **THEN** the map has exactly the keys `field` and `summary`, each a component, and `npm run check` fails if a type is added without an entry

### Requirement: Routes of the flow
`/aggiungi/<kind>` (kind `ricetta` or `ingrediente`) SHALL redirect with status 307 to the first screen of its flow, `/aggiungi/<kind>/<screen>` SHALL serve that screen, and an unknown kind or an unknown screen SHALL be a 404 like any other page. Every screen of a kind SHALL get its choices from the database through `readChoices`, loaded once for the kind.

#### Scenario: Redirect and screens
- **WHEN** `GET /aggiungi/ricetta` (no redirect followed), `GET /aggiungi/ricetta/title`, `GET /aggiungi/ingrediente/riepilogo`, `GET /aggiungi/ricetta/nope` and `GET /aggiungi/piatto/title` are requested
- **THEN** the answers are 307 with `Location: /aggiungi/ricetta/title`, 200, 200, 404 and 404

#### Scenario: Options from the database
- **WHEN** the content has the courses `primo` and `dolce` and `GET /aggiungi/ricetta/course` is requested
- **THEN** the HTML has the two options with their names and values, and none of any other course

### Requirement: One question per screen
A `field` screen SHALL show the question as its only `h1`, the hint under it, one input for the kind of the field, a line "Domanda N di M" with a `<progress>`, and the buttons "Precedente" and "Avanti" ("Salta" instead of "Avanti" while an optional field's answer is blank). The text of the page `<title>` is the question followed by " – Ricettario collaborativo".

#### Scenario: A text screen
- **WHEN** the screen `title` of the recipe is rendered with an empty draft
- **THEN** the `h1` is "Titolo?", the hint is the catalogue's, there is a text input, the progress line reads "Domanda 1 di 11", and the buttons are "Precedente" and "Avanti"

#### Scenario: An optional screen
- **WHEN** the screen `cook_minutes` is rendered with no answer, and again with the answer `20`
- **THEN** the forward button reads "Salta" the first time and "Avanti" the second

#### Scenario: Look and phone (manual)
- **WHEN** a screen is opened at 360 and at 1280 pixels wide
- **THEN** it reads as part of the paper cookbook (palette of `src/app.css`, serif headings), the input and buttons are easy to tap, and nothing overflows; manual step in `docs/manual-steps.md`

### Requirement: Inputs by kind
`text` SHALL be a one-line input, `longtext` a textarea, `integer` and `number` a text input with a numeric `inputmode` (never `type="number"`), `choice` a `<select>` of the options of `choicesOf`, and `choices` an ordered list of the values picked, each removable, with a `<select>` of the values not yet picked. A field with no options SHALL show "Nessuna scelta disponibile.".

#### Scenario: Choice
- **WHEN** the screen `course` is rendered with the courses `primo` and `dolce`
- **THEN** it has one `<select>` whose options are "Primo" and "Dolce" with their ids as values

#### Scenario: Several choices in order
- **WHEN** the screen `origin` is rendered with the draft `['IT', 'FR']`
- **THEN** the picked list shows "Italia" then "Francia", each with a remove button, and the `<select>` offers neither of the two but every other country

#### Scenario: Numbers
- **WHEN** the screens `servings` and `prep_minutes` are rendered
- **THEN** each input is `type="text"` with `inputmode="numeric"`

#### Scenario: No options
- **WHEN** the screen `category` is rendered with no categories
- **THEN** it shows "Nessuna scelta disponibile." and no `<select>` option to pick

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
- **THEN** the result has the error "Scrivi un numero intero, almeno 1." and the draft still has `servings: 4`

#### Scenario: Error shown
- **WHEN** the screen `servings` is rendered with the error "Scrivi un numero intero, almeno 1." and the input `abc`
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
"Precedente" SHALL always move to the previous screen. The answer typed on the screen being left is kept when valid and dropped when wrong (the earlier value stays); the previous screen shows its answer.

#### Scenario: Back with a valid and with a wrong answer
- **WHEN** `submit` is called back for `servings` with `6` on a draft with `servings: 4`, and then called back with `abc` on the draft it returned
- **THEN** the first result has no error and `servings: 6`; the second has no error and keeps `servings: 6`; neither refuses the move

#### Scenario: Back and forward (manual)
- **WHEN** three screens are answered, "Precedente" is pressed twice and "Avanti" twice
- **THEN** each screen shows the answer given; the browser's Back and the site's back button move between the same screens; manual step in `docs/manual-steps.md`

### Requirement: Progress
The progress of a screen SHALL count the question screens only (not `riepilogo`): the position of the screen and the total, shown as "Domanda N di M".

#### Scenario: Counts
- **WHEN** the progress of `name`, `allergens` of the ingredient flow and `tools` of the recipe flow is computed
- **THEN** it is 1 of 8, 8 of 8 and 11 of 11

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
A draft read from the browser's storage SHALL keep only keys of the kind's catalogue whose value has the right type and passes `checkAnswer`; invalid JSON, another version or a missing slot give an empty draft; a storage that throws SHALL NOT break the wizard, which then keeps the draft in memory only.

#### Scenario: Damaged slot
- **WHEN** the stored value is `{`, `{"v":2,"draft":{}}`, `{"v":1,"draft":{"servings":"x","title":"Torta","extra":1,"prep_minutes":-1}}` and storage whose `getItem` throws
- **THEN** `loadDraft` returns an empty draft for the first, second and fourth, and `{ title: 'Torta' }` for the third, and never throws

### Requirement: Resume or restart
On the choice page a kind that has a stored draft SHALL show "Riprendi" (to the first screen not done of that draft) and "Ricomincia" (discards it, then opens the first screen) instead of its plain link; a kind with no draft keeps the plain link. Opening a screen directly with a draft that does not reach it SHALL replace the address with the first screen not done.

#### Scenario: Choice page with a draft (checked on the logic)
- **WHEN** the resume target is computed for a stored recipe draft with the answers up to `servings` and for no draft
- **THEN** the target is `/aggiungi/ricetta/prep_minutes` and none

#### Scenario: Screen out of order (manual)
- **WHEN** with an empty draft `/aggiungi/ricetta/servings` is typed in the address bar
- **THEN** the page ends up on `/aggiungi/ricetta/title` and Back does not return to the typed address; manual step in `docs/manual-steps.md`

### Requirement: Summary screen
The `riepilogo` screen SHALL list, for every `field` screen, its label and the answer written in Italian (the name of a chosen option, `—` for a skipped one) with a link "Modifica" to that screen. In the recipe flow it SHALL end with a note that ingredients and steps cannot be added yet and have no save; in the ingredient flow it holds the save form.

#### Scenario: Rows
- **WHEN** `summaryRows` is computed for an ingredient draft with `name: 'Aglio'`, `category: 'verdura'` (name "Verdura"), `cost: 'low'`, `diet: 'vegan'`
- **THEN** the first rows read "Nome?" "Aglio", "Categoria?" "Verdura", "Costo?" "Costo basso", "Dieta?" "Vegano" and the rest "—", each with a link to `/aggiungi/ingrediente/<screen>`

#### Scenario: Recipe summary has no save
- **WHEN** `GET /aggiungi/ricetta/riepilogo` is requested
- **THEN** the HTML has no form with the field `draft` and no button "Salva"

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
- **WHEN** the action `?/save` is posted at `/aggiungi/ricetta/riepilogo` and at `/aggiungi/ingrediente/name`
- **THEN** both answer HTTP 404 and nothing is written

### Requirement: Errors link to the screen
The summary SHALL show the errors of a refused save in Italian, above the form and in a `role="alert"` region, each error whose field has a screen with a link "Correggi" to that screen, and the import's own errors as `formatErrors` prints them. The stored draft SHALL be discarded only when the save succeeded.

#### Scenario: Error with a link
- **WHEN** the summary is rendered with the failure `{ errors: [{ field: 'name', message: 'L\'id "zenzero" esiste già: scegli un altro nome.' }] }`
- **THEN** the message is in a `role="alert"` region with a link "Correggi" to `/aggiungi/ingrediente/name`; an error with no field has the message and no link

#### Scenario: Draft kept on failure (manual)
- **WHEN** a name that exists is saved, then the tab is reloaded
- **THEN** the answers are still there; after a name that does not exist is saved the page shows the ingredient and `/aggiungi` offers no "Riprendi" for it; manual step in `docs/manual-steps.md`

### Requirement: One write seam
The pages and the action of the flow SHALL reach the content only through the core (`readChoices`, `readExisting`, `checkAddition`) and `save`: no module under `src/routes/` or `src/lib/add-content/` writes a file.

#### Scenario: No file writes
- **WHEN** the source files under `src/routes/aggiungi/` and `src/lib/add-content/` are read
- **THEN** none imports `node:fs` or `fs`, and the action calls `save` for every write; checked in a unit test

### Requirement: Texts defined once
The Italian texts of the flow that are not the catalogue's ("Aggiungi", "Cosa vuoi aggiungere?", "Una ricetta", "Un ingrediente", "Precedente", "Avanti", "Salta", "Modifica", "Correggi", "Riprendi", "Ricomincia", "Salva l'ingrediente", the progress line and the notes) SHALL be defined once in `src/lib/labels.ts`.

#### Scenario: One definition
- **WHEN** `src/lib/labels.ts` and the components of the flow are read
- **THEN** the texts are defined in `src/lib/labels.ts` and written in no component

