## ADDED Requirements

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

## MODIFIED Requirements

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
