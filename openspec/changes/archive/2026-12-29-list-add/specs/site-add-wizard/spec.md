## MODIFIED Requirements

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
