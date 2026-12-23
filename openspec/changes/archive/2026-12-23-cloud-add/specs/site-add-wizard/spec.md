# Spec Delta

## MODIFIED Requirements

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
- **THEN** the choice page is shown; manual step in `docs/manual-steps.md`

### Requirement: One write seam
The pages of the flow SHALL write nothing themselves: the action of the summary writes only through the save of `content-add-save`. No module under `src/routes/` or `src/lib/add-content/` writes a file or a row of the database.

#### Scenario: No file writes
- **WHEN** the source files under `src/routes/aggiungi/` and `src/lib/add-content/` are read
- **THEN** none imports `node:fs` or `fs`, and none inserts, updates or deletes in the database; checked in a unit test

## REMOVED Requirements

### Requirement: Saving is suspended
**Reason**: Saving works again.
**Migration**: "Save action".

### Requirement: Upload too large
**Reason**: Photos are shrunk before they are sent, so a total of 100 MB no longer makes sense.
**Migration**: "Limits of an upload" and "Save not answered".

## ADDED Requirements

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
- **THEN** its page opens, and `/aggiungi` offers "Una ricetta" and no "Riprendi"; manual step in `docs/manual-steps.md`

### Requirement: Photos prepared in the browser
A chosen photo SHALL be turned in the browser, before it is sent, into an upright JPEG of at most 1200 px on the longest side and 400 000 bytes, keeping its proportions, never enlarged, transparent parts white, with no metadata of the original (such as the place). If it is too heavy its quality, then its sides, SHALL be lowered until it fits: weight is never an error.

#### Scenario: Size (checked on the function)
- **WHEN** the target size is computed for 4000×3000, 3000×4000, 1200×900 and 300×200
- **THEN** it is 1200×900, 900×1200, 1200×900 and 300×200

#### Scenario: Heavy photo (checked with a fake encoder)
- **WHEN** the encoder gives more than 400 000 bytes for every quality at 1200 px and less at a smaller size
- **THEN** the result is the first encoding of at most 400 000 bytes, with smaller sides in the same proportions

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
At most 20 photos SHALL be sent in one save: over that the summary sends nothing and shows "Troppe foto: al massimo 20 per volta.", and the server refuses with HTTP 400 and the same error. A request that declares a body over 10 000 000 bytes SHALL be refused with HTTP 413: the server receives the body to its end but discards it, keeping none of it in memory.

#### Scenario: Number of photos (checked on the function)
- **WHEN** the check gets 20 photos, then 21
- **THEN** the first is accepted and the second gives the error

#### Scenario: Server
- **WHEN** a valid recipe with 21 new ingredients and a photo for each is posted, and then a body of 10 000 001 bytes
- **THEN** the answers are HTTP 400 with that error and HTTP 413, which the client receives with no connection error, and nothing is written

### Requirement: Save not answered
When no valid answer to a save arrives, or the server cannot read its body, the error SHALL be "L'invio non è riuscito. Controlla la connessione e riprova.". The summary SHALL stay on the page with the answers and the photos kept.

#### Scenario: Body that fails
- **WHEN** the action gets a request whose body fails while it is read
- **THEN** the answer is HTTP 400 with that error and nothing is written

#### Scenario: Server stopped (manual)
- **WHEN** the server is stopped and "Salva la ricetta" is pressed with a photo chosen, then the server is started and it is pressed again
- **THEN** the first shows the error on the summary with the photo still chosen, the second saves the recipe with its photo; manual step in `docs/manual-steps.md`
