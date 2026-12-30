## MODIFIED Requirements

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
