# ingredient-edit Specification

## Purpose

Editing a saved ingredient from the site, photo included: who can, the screens, the unsaved changes and the save.
## Requirements
### Requirement: Who can edit ingredients
Only a user with the level `edit` and the owner SHALL be able to edit ingredients. For any other signed-in user every address and action under `/modifica/ingrediente` SHALL answer HTTP 404 and change nothing.

#### Scenario: Levels
- **WHEN** `/modifica/ingrediente/aglio/riepilogo` is requested by users with the levels `read`, `add` and `edit`, and by the owner whose stored level is `read`
- **THEN** the first two get HTTP 404 and the others HTTP 200

#### Scenario: Save without the level
- **WHEN** a user with the level `add` posts a valid edit to `/modifica/ingrediente/aglio/riepilogo?/save`
- **THEN** the answer is HTTP 404 and the database is unchanged

### Requirement: Ingredient edit addresses
`/modifica/ingrediente/<id>` SHALL redirect with status 307 to `/modifica/ingrediente/<id>/riepilogo`, and below it the screens SHALL have the same names as in adding an ingredient. An unknown ingredient or screen, and any entry address, SHALL answer HTTP 404.

#### Scenario: Statuses
- **WHEN** an editor requests, for the existing ingredient `aglio`, `/modifica/ingrediente/aglio`, `/modifica/ingrediente/aglio/name`, `/modifica/ingrediente/aglio/title`, `/modifica/ingrediente/aglio/new_ingredients`, `/modifica/ingrediente/aglio/name/1/text` and `/modifica/ingrediente/nope/riepilogo`
- **THEN** the answers are 307 to the summary, 200, 404, 404, 404 and 404

### Requirement: Summary filled with the ingredient
The edit SHALL start from the wizard's summary, filled with every stored answer of the ingredient; an allergen declaration of none shows as "Nessuno", and an answer not stored as `—`. The line above the heading SHALL read "Modifica ingrediente".

#### Scenario: Every field
- **WHEN** the edit of an ingredient with a description, two months, origins `IT` then `FR` and two allergens is opened
- **THEN** the summary shows each stored value, with the origins in that order

#### Scenario: Nothing changed, saved
- **WHEN** that ingredient is saved without any change
- **THEN** its rows, months, origins, allergens and photo are the same as before, its version aside

#### Scenario: Allergens never stated
- **WHEN** an ingredient with no allergen and no declaration of none is opened and saved without answering "Allergeni"
- **THEN** the summary shows `—`, and the save answers HTTP 400 with the error of adding and "Correggi" to the allergens screen

### Requirement: Same ingredient screens as adding
Editing SHALL use the screens of adding an ingredient, with the same questions, hints, inputs and checks, without the line "Domanda N di M". All links SHALL stay under `/modifica/ingrediente/<id>`. "Avanti" SHALL open the first screen not done, or the summary, and "Precedente" the summary; on a new category's name screen (capability `list-entries`) both move as in adding. Every screen can be opened at any time.

#### Scenario: One answer changed
- **WHEN** "Modifica" of "Costo?" is followed, another cost is chosen and "Avanti" is pressed
- **THEN** the summary opens with the new cost

#### Scenario: A question
- **WHEN** the screen `name` is rendered for the edit of "Aglio"
- **THEN** it has the question, hint and input of adding, the input holds `Aglio`, and there is no "Domanda" line

#### Scenario: Back from a new category
- **WHEN** "Precedente" is pressed on the name screen of a new category in an ingredient edit
- **THEN** the category screen is shown again, not the summary

### Requirement: Unsaved ingredient changes kept in the browser
Changed answers SHALL be kept in `localStorage`, in one slot per ingredient (`ricettario:modifica:ingrediente:<id>`) with the version they started from, and restored as for recipes (capability `recipe-edit`). A draft equal to the stored ingredient, the order of months and allergens aside, SHALL leave no slot.

#### Scenario: Restored
- **WHEN** the cost of `aglio` is changed and the edit is left and opened again from the ingredient page
- **THEN** the summary shows the new cost and "Hai ripreso le modifiche non salvate."

#### Scenario: Changed and put back
- **WHEN** an allergen of two is removed and chosen again, so that the two are in another order
- **THEN** no slot of the ingredient is stored

#### Scenario: Apart from adding and recipes
- **WHEN** a new ingredient is started, and a recipe with the id `pesto` and the ingredient `pesto` are both being edited
- **THEN** saving the ingredient `pesto` leaves the other two drafts as they were

### Requirement: Cancelling an ingredient edit
The edit summary SHALL have a button "Annulla" instead of "Precedente". With no change it opens the ingredient page. With changed answers or photo it SHALL first ask, with "Sì, annulla le modifiche" and "Continua a modificare"; confirming discards them and opens the ingredient page.

#### Scenario: Confirmed
- **WHEN** the name is changed, then "Annulla" and "Sì, annulla le modifiche" are pressed
- **THEN** the ingredient page opens with the old name, and opening the edit again shows it without the note

#### Scenario: Not confirmed
- **WHEN** "Annulla" and then "Continua a modificare" are pressed
- **THEN** the summary stays with the changes

### Requirement: Saving an ingredient edit
"Salva le modifiche" SHALL replace the answers of the ingredient with the draft's, checked again on the server with the rules of adding, with the photo and the log entry: all or nothing. The answer SHALL be 303 to the ingredient page. An answer now blank SHALL be removed. A refused edit answers HTTP 400 with its errors, a failed write HTTP 500, as in `content-add-save`.

#### Scenario: Changed ingredient
- **WHEN** an edit of `aglio` changes name, category and diet, removes the description and every month, and replaces the allergens with "Nessuno"
- **THEN** the answer is 303 to `/ingredienti/aglio`, the database holds exactly the new answers with a null description, no month and no allergen row, declared free

#### Scenario: Recipes follow
- **WHEN** the only animal ingredient of a recipe is edited to the diet `vegan`, with the name "Panna di soia" and the allergen "Soia"
- **THEN** the recipe page shows that name, the vegan badge and that allergen, and its lines are unchanged

#### Scenario: Wrong answers
- **WHEN** an edit with an unknown category, one with "Nessuno" beside an allergen, and the text `{` are posted
- **THEN** each answers HTTP 400 with the errors of adding, and the database is unchanged

#### Scenario: Failure in the middle
- **WHEN** the database refuses the last statement of the write of an edit with a photo
- **THEN** the answer is HTTP 500 with the error of adding, and no row of any table has changed

### Requirement: Name of an edited ingredient
An edit SHALL be refused, on the name, when the new name has no id, when it equals another ingredient's name ignoring case, or when its id is another ingredient's id or the id of another ingredient's name. The ingredient's own id and name never count against it.

#### Scenario: Another ingredient's name
- **WHEN** `aglio` is renamed to "cipolla" while `cipolla` exists, or to "Cìpolla"
- **THEN** each answers HTTP 400 with an error linked to the name, and nothing is written

#### Scenario: Own name in another form
- **WHEN** `aglio` is renamed to "AGLIO", and then to "Aglio rosso", and then back to "Aglio"
- **THEN** each save succeeds

#### Scenario: Name taken meanwhile
- **WHEN** someone else adds "Scalogno" between the check and the write of renaming `aglio` to "Scalogno"
- **THEN** the answer is HTTP 400 with `Esiste già un ingrediente di nome "Scalogno": scegli un altro nome.` and `aglio` is unchanged

### Requirement: Ingredient address stays
An edit SHALL never change the id of the ingredient, whatever the name or the request says.

#### Scenario: New name
- **WHEN** `aglio` is renamed to "Aglio rosso", with another `id` forged in the posted draft
- **THEN** `/ingredienti/aglio` shows "Aglio rosso" and `/ingredienti/aglio-rosso` answers HTTP 404

#### Scenario: Line typed with the new or the old name
- **WHEN** after that rename "Aglio rosso", or "Aglio", is typed as the ingredient of a recipe's line
- **THEN** each gives the line the ingredient `aglio`, with no new ingredient

### Requirement: Photo of an edited ingredient
The section "Foto" of the edit SHALL show the current photo with "Togli". Choosing a file replaces it; "Togli" marks it to be removed, with "La foto sarà tolta quando salvi." and "Rimetti" to undo. Nothing changes before the save, and without a choice the photo stays as it is.

#### Scenario: Kept
- **WHEN** an ingredient with a photo is saved with another cost and no photo choice
- **THEN** its photo route serves the same bytes as before

#### Scenario: Added and replaced
- **WHEN** a JPEG is chosen for an ingredient without a photo, and for one with a WebP photo, and each is saved
- **THEN** each photo route serves the bytes sent as `image/jpeg`

#### Scenario: Removed
- **WHEN** "Togli" is pressed on the current photo and the edit is saved
- **THEN** the ingredient page shows the placeholder, the photo route answers HTTP 404 and no photo bytes of the ingredient are stored

#### Scenario: Wrong photo
- **WHEN** an edit is posted with a file that is not a JPEG or is over 400 000 bytes
- **THEN** the answer is HTTP 400 with the error of adding, and the ingredient and its photo are unchanged

### Requirement: Concurrent ingredient save refused
A save SHALL be refused with HTTP 409, writing nothing, when the ingredient was saved after the edit started, also between the check and the write. The error SHALL be "Nel frattempo questo ingrediente è stato modificato: le tue modifiche non sono state salvate. Premi «Annulla» per ripartire dalla versione aggiornata.". The answers stay on the summary. An ingredient deleted in the meantime, restored or added again included, answers HTTP 404 instead (capability `ingredient-delete`).

#### Scenario: Second save
- **WHEN** two editors open `aglio`, the first saves and then the second saves another name
- **THEN** the second gets HTTP 409 with that error, the ingredient is wholly the first one's and no log entry of the second is stored

#### Scenario: Same moment
- **WHEN** both saves pass the check before either writes
- **THEN** one answers 303 and the other HTTP 409

#### Scenario: Version missing or wrong
- **WHEN** a valid edit is posted without a version, or with `x`
- **THEN** the answer is HTTP 400 with "La bozza inviata non è valida." and nothing is written

### Requirement: Ingredient edit without an answer
When no valid answer to the save arrives, or the photo or the body are over the limits of an upload, the edit SHALL behave as adding does: same errors and statuses, answers and photo choice kept. The unsaved changes SHALL leave the browser only after a successful save or a confirmed cancellation.

#### Scenario: Body over the limit
- **WHEN** a body of 10 000 001 bytes is posted to the save of an ingredient edit
- **THEN** the answer is HTTP 413 and nothing is written

#### Scenario: After the save
- **WHEN** an edit is saved and opened again
- **THEN** the summary shows the saved ingredient without the note

