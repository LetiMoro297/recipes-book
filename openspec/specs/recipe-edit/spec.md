# recipe-edit Specification

## Purpose
Editing a saved recipe from the site, photo included: who can, the screens, the unsaved changes and the save.
## Requirements
### Requirement: Who can edit
Only a user with the level `edit` and the owner SHALL be able to edit recipes, whoever added them. For any other signed-in user every address and action under `/modifica` SHALL answer HTTP 404 and change nothing.

#### Scenario: Levels
- **WHEN** `/modifica/ricetta/torta/riepilogo` of an existing recipe is requested by users with the levels `read`, `add` and `edit`, and by the owner whose stored level is `read`
- **THEN** the first two get HTTP 404 and the others HTTP 200

#### Scenario: Save without the level
- **WHEN** a user with the level `add` posts a valid edit to `/modifica/ricetta/torta/riepilogo?/save`
- **THEN** the answer is HTTP 404 and the database is unchanged

### Requirement: Edit addresses
`/modifica/ricetta/<id>` SHALL redirect with status 307 to `/modifica/ricetta/<id>/riepilogo`. Below it the screens and entry screens SHALL have the same names as in adding a recipe. An unknown recipe, screen, entry address or kind SHALL answer HTTP 404. Ingredients are in the capability `ingredient-edit`.

#### Scenario: Statuses
- **WHEN** an editor requests, for the existing recipe `torta`, `/modifica/ricetta/torta`, `/modifica/ricetta/torta/title`, `/modifica/ricetta/torta/ingredients/1/quantity`, `/modifica/ricetta/torta/new_ingredients/1/cost`, `/modifica/ricetta/torta/nope`, `/modifica/ricetta/torta/title/1/text`, `/modifica/ricetta/nope/riepilogo` and `/modifica/piatto/torta/riepilogo`
- **THEN** the answers are 307 to the summary, 200, 200, 200, 404, 404, 404 and 404

### Requirement: Summary filled with the recipe
The edit SHALL start from the wizard's summary, filled with every stored answer of the recipe: lists in the stored order, a groups answer "Sì" exactly when the entries of that list have a group, skipped answers as `—`. The line above the heading SHALL read "Modifica ricetta".

#### Scenario: Every field
- **WHEN** the edit of a recipe with an index title, cooking time, inventor, link, notes, two tools, grouped ingredient lines with quantity, unit and note, and steps without groups is opened
- **THEN** the summary shows each stored value, "Sì" for the ingredient groups, "No" for the step groups, and the lines and steps in the stored order

#### Scenario: Nothing changed, saved
- **WHEN** that recipe is saved without any change
- **THEN** its rows, tools, lines, steps and photo are the same as before, its version aside

### Requirement: Same screens as adding
Editing SHALL use the wizard's screens with the same questions, hints, inputs, checks, limits and new ingredients as adding (capability `site-add-wizard`), without the line "Domanda N di M". All links of the screens SHALL stay under `/modifica/ricetta/<id>`.

#### Scenario: A question
- **WHEN** the screen `servings` is rendered for the edit of a recipe for 4
- **THEN** it has the question, hint and input of adding, the input holds `4`, and there is no "Domanda" line

#### Scenario: Links
- **WHEN** the summary and the list screen of the ingredients are rendered for the edit of `torta`
- **THEN** every "Modifica", "Aggiungi un ingrediente" and "Correggi" link starts with `/modifica/ricetta/torta/`

### Requirement: Return to the summary
In an edit, "Avanti" on a question, list or new-ingredients screen SHALL open the first screen not done, or the summary when all are done. "Precedente" SHALL keep a valid answer, drop a wrong one and open the summary. Inside an entry, and on a new entry's text screens (capability `list-entries`), the buttons move as in adding.

#### Scenario: One answer changed
- **WHEN** "Modifica" of "Per quante persone?" is followed, `6` is typed and "Avanti" is pressed
- **THEN** the summary opens and shows 6

#### Scenario: Groups turned on
- **WHEN** the ingredient groups go from "No" to "Sì" and "Avanti" is pressed
- **THEN** the ingredient list opens, with each line to complete

#### Scenario: New ingredient
- **WHEN** a line with the new ingredient "Peperoncino" is added and "Avanti" is pressed on the list
- **THEN** the screen of the new ingredients opens, and once it is described "Avanti" opens the summary

#### Scenario: Back from a new entry
- **WHEN** "Precedente" is pressed on the name screen of a new course in an edit
- **THEN** the course screen is shown again, not the summary

### Requirement: Screens open in any order
In an edit every screen SHALL be reachable at any time, the summary included, whatever answers are missing. An entry address the draft does not have SHALL be replaced with its list or hub screen, and the hub with no new ingredient with the summary. A save with missing answers is refused with their errors.

#### Scenario: Reach (checked on the logic)
- **WHEN** the redirect target is asked, for the edit of `torta` with two complete lines and the ingredient groups just turned on, for `riepilogo`, `steps`, `ingredients/9/quantity` and `new_ingredients`
- **THEN** the targets are none, none, `/modifica/ricetta/torta/ingredients` and `/modifica/ricetta/torta/riepilogo`

#### Scenario: Incomplete save
- **WHEN** the summary with lines that miss their group is saved
- **THEN** the answer is HTTP 400 with one error per line, each with "Correggi" to its group screen, and nothing is written

### Requirement: Unsaved changes kept in the browser
Changed answers SHALL be kept in `localStorage`, in one slot per recipe (`ricettario:modifica:ricetta:<id>`) with the version they started from, apart from the drafts of adding, and read with the same distrust. A draft equal to the stored recipe SHALL leave no slot. Opening the edit again SHALL restore the changes with the note "Hai ripreso le modifiche non salvate.", except those of an earlier recipe at the same address (capability `recipe-delete`).

#### Scenario: Restored
- **WHEN** the servings of `torta` are changed to 6 and the edit is left and opened again from the recipe page
- **THEN** the summary shows 6 and the note

#### Scenario: Changed and put back
- **WHEN** the servings go from 4 to 6 and then back to 4
- **THEN** no slot of `torta` is stored

#### Scenario: Apart from adding
- **WHEN** a new recipe is started, then `torta` is edited and saved
- **THEN** `/aggiungi` still offers to resume the new recipe with its answers

#### Scenario: Damaged slot
- **WHEN** the slot holds `{` or has no valid version
- **THEN** the summary shows the stored recipe, without the note

### Requirement: Cancelling an edit
The edit summary SHALL have a button "Annulla" instead of "Precedente". With no change it opens the recipe page. With changed answers or photos it SHALL first ask, with "Sì, annulla le modifiche" and "Continua a modificare"; confirming discards them and opens the recipe page.

#### Scenario: Confirmed
- **WHEN** the title is changed, "Annulla" and then "Sì, annulla le modifiche" are pressed
- **THEN** the recipe page opens with the old title, and opening the edit again shows the old title without the note

#### Scenario: Not confirmed
- **WHEN** "Annulla" and then "Continua a modificare" are pressed
- **THEN** the summary stays with the changes

### Requirement: Saving an edit
"Salva le modifiche" SHALL replace the answers of the recipe with the draft's, checked again on the server with the rules of adding, together with the new ingredients, the photos and the log entry: all or nothing. The answer SHALL be 303 to the recipe page. An answer now blank SHALL be removed. A refused edit answers HTTP 400 with its errors, a failed write HTTP 500, as in `content-add-save`.

#### Scenario: Changed recipe
- **WHEN** an edit of `torta` changes the title, removes the notes, the cooking time and a tool, swaps two steps and adds a line with the new "Peperoncino"
- **THEN** the answer is 303 to `/ricette/torta`, the database holds exactly the new answers with null notes and cooking time, and `peperoncino` exists

#### Scenario: Wrong answers
- **WHEN** an edit with an unknown course, one with an index title that is not in the title, and the text `{` are posted
- **THEN** each answers HTTP 400 with the errors of adding, and the database is unchanged

#### Scenario: Failure in the middle
- **WHEN** the database refuses the last statement of the write of an edit with a new ingredient and a photo
- **THEN** the answer is HTTP 500 with the error of adding, and no row of any table has changed

#### Scenario: Ingredient added meanwhile
- **WHEN** the new "Peperoncino" of an edit is added by someone else between the check and the write
- **THEN** the answer is HTTP 400 with the "appena stato aggiunto" error of adding, the recipe is unchanged, and the same save sent again succeeds

### Requirement: Address and author stay
An edit SHALL never change the id of the recipe nor its author, whatever the title or the request says. The title of an edit SHALL NOT be refused because its id belongs to another recipe.

#### Scenario: New title
- **WHEN** `torta`, by "Anna", is edited by "Zoe" to the title "Crostata", with `id` and `author` forged in the posted draft
- **THEN** `/ricette/torta` shows "Crostata" by "Anna", `/ricette/crostata` answers HTTP 404, and the card of the schedario is filed under C at `/schedario#torta`

#### Scenario: Title of another recipe
- **WHEN** `torta` is edited to the title "Pasta" while a recipe `pasta` exists
- **THEN** the edit is saved and the recipe `pasta` is unchanged

### Requirement: Photo of an edited recipe
The section "Foto" of the edit SHALL show the current photo with "Togli". Choosing a file replaces it; "Togli" marks it to be removed, with "La foto sarà tolta quando salvi." and "Rimetti" to undo. Nothing changes before the save, and without a choice the photo stays as it is. The choice is kept in memory only, and new ingredients have their controls, as in adding.

#### Scenario: Kept
- **WHEN** a recipe with a photo is saved with another title and no photo choice
- **THEN** its photo route serves the same bytes as before

#### Scenario: Added and replaced
- **WHEN** a JPEG is chosen for a recipe without a photo, and for one with a WebP photo, and each is saved
- **THEN** each photo route serves the bytes sent as `image/jpeg`, and the replaced one has another `ETag`

#### Scenario: Removed
- **WHEN** "Togli" is pressed on the current photo and the edit is saved
- **THEN** the recipe page shows the placeholder, the photo route answers HTTP 404 and no photo bytes of the recipe are stored

#### Scenario: Undone
- **WHEN** "Togli" and then "Rimetti" are pressed, or a file is chosen and then removed, and the edit is saved
- **THEN** the photo is the one before

#### Scenario: Wrong photo
- **WHEN** an edit is posted with a file that is not a JPEG or is over 400 000 bytes
- **THEN** the answer is HTTP 400 with the error of adding, and the recipe and its photo are unchanged

### Requirement: Concurrent save refused
A save SHALL be refused with HTTP 409, writing nothing, when the recipe was saved after the edit started, also when the other save lands between the check and the write. A recipe since deleted is not this case (capability `recipe-delete`). The error SHALL be "Nel frattempo questa ricetta è stata modificata: le tue modifiche non sono state salvate. Premi «Annulla» per ripartire dalla versione aggiornata.". The answers stay on the summary.

#### Scenario: Second save
- **WHEN** two editors open `torta`, the first saves the title "Uno" and the second then saves the title "Due" with a new ingredient
- **THEN** the second gets HTTP 409 with that error, the recipe is wholly the first one's, and neither the ingredient nor a log entry of the second is stored

#### Scenario: Same moment
- **WHEN** both saves pass the check before either writes
- **THEN** one answers 303 and the other HTTP 409, and the recipe is wholly the winner's

#### Scenario: Old unsaved changes
- **WHEN** unsaved changes are restored after someone else saved the recipe, and are saved
- **THEN** the save is refused with that error

#### Scenario: Starting again
- **WHEN** after the refusal "Annulla" is confirmed and the edit is opened again
- **THEN** the summary shows the recipe as the other person saved it, and a save succeeds

#### Scenario: Version missing or wrong
- **WHEN** a valid edit is posted without a version, or with `x`
- **THEN** the answer is HTTP 400 with "La bozza inviata non è valida." and nothing is written

### Requirement: Edit without an answer
When no valid answer to the save of an edit arrives, or the photos or the body are over the limits of an upload, the edit SHALL behave as adding does: same errors, same statuses, and answers and photo choices kept. The unsaved changes SHALL leave the browser only after a successful save or a confirmed cancellation, with two exceptions (capability `recipe-delete`): a confirmed deletion of the recipe, even if it then fails, and opening the edit of a new recipe at the same address.

#### Scenario: Body over the limit
- **WHEN** a body of 10 000 001 bytes is posted to the save of an edit
- **THEN** the answer is HTTP 413 and nothing is written

#### Scenario: After the save
- **WHEN** an edit is saved and opened again
- **THEN** the summary shows the saved recipe without the note

