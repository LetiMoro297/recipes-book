# recipe-delete Specification

## Purpose

The owner deletes a recipe from the site, for good, and nothing left from it reaches a later recipe at the same address.

## Requirements

### Requirement: Who can delete
Only the owner SHALL be able to delete a recipe, whoever added it. For any other signed-in user, whatever their level, the recipe page SHALL have no delete button or confirmation, and posting `?/delete` to it SHALL answer HTTP 404 and change nothing.

#### Scenario: Button
- **WHEN** `/ricette/torta` is requested by users with the levels `read`, `add` and `edit`, and by the owner whose stored level is `read`
- **THEN** only the owner's HTML has "Elimina" and the confirmation

#### Scenario: Posted without being the owner
- **WHEN** a user with the level `edit`, the author of `torta` included, posts to `/ricette/torta?/delete`
- **THEN** the answer is HTTP 404 and the database is unchanged

### Requirement: Confirmation before deleting
"Elimina", at the end of the recipe page, SHALL delete nothing by itself: it SHALL open a confirmation that names the recipe and says the deletion cannot be undone, with "Sì, elimina la ricetta" and "Annulla". It SHALL work without JavaScript. "Annulla", Esc or a click outside SHALL close it and change nothing.

#### Scenario: Asked first
- **WHEN** the owner presses "Elimina" on `/ricette/torta`, titled "Torta"
- **THEN** the confirmation shows "Eliminare «Torta»?", "Non si può annullare.", "Sì, elimina la ricetta" and "Annulla", with "Annulla" focused, and the recipe still exists

#### Scenario: Not confirmed
- **WHEN** the owner presses "Annulla" in the confirmation
- **THEN** the confirmation closes, the recipe page stays and the database is unchanged

### Requirement: Deleting a recipe
Confirming SHALL delete the recipe with its tools, ingredient lines, steps and photo, together with its log entry: all or nothing. The answer SHALL be 303 to `/schedario`. Ingredients, courses, units, tools and the other recipes SHALL stay, also those only the deleted recipe used.

#### Scenario: Deleted
- **WHEN** the owner confirms the deletion of `torta`, which has a photo, two tools, lines and steps
- **THEN** the answer is 303 to `/schedario`, no row of `torta` is left in the recipe tables, its ingredients and tools and the other recipes are unchanged

#### Scenario: Gone everywhere
- **WHEN** `/ricette/torta`, its photo, `/modifica/ricetta/torta/riepilogo` and `/schedario` are then requested
- **THEN** the first three answer HTTP 404 and the schedario has no card of `torta`

#### Scenario: Unknown or already deleted
- **WHEN** the owner posts `?/delete` to `/ricette/nope`, or to `/ricette/torta` a second time
- **THEN** the answer is HTTP 404 and nothing is written

#### Scenario: Failed write
- **WHEN** the write of a deletion fails
- **THEN** the answer is HTTP 500, the recipe is whole and the log has no new entry

#### Scenario: Same title again
- **WHEN** "Torta" is deleted and a new recipe "Torta" is added
- **THEN** it is saved at `/ricette/torta`

### Requirement: Edits of a deleted recipe
Saving an edit of a recipe deleted in the meantime SHALL answer HTTP 404 and write nothing, new ingredients included, also when the deletion happens while the save is being checked.

#### Scenario: Saved after the deletion
- **WHEN** an edit of `torta` with a new ingredient is open, the owner deletes `torta` and the edit is saved
- **THEN** the answer is HTTP 404, and neither the recipe nor the new ingredient is stored

#### Scenario: Deleted during the save
- **WHEN** `torta` is deleted between the check of a save and its write
- **THEN** the answer is HTTP 404, not the conflict of a concurrent edit, and nothing is written

#### Scenario: Same title added again
- **WHEN** an edit of `torta` is open, `torta` is deleted, a new recipe "Torta" is added at the same address and the old edit is saved
- **THEN** the answer is HTTP 404, the new recipe is unchanged and nothing else is written

#### Scenario: Added again during the save
- **WHEN** `torta` is deleted and added again between the check of a save and its write
- **THEN** the answer is HTTP 404, not the conflict, and nothing is written

#### Scenario: Recipe older than this rule
- **WHEN** an edit of a recipe stored before this change is open, the recipe is deleted and added again, and the old edit is saved
- **THEN** the answer is HTTP 404 and the new recipe is unchanged

### Requirement: Unsaved changes of a deleted recipe
Confirming a deletion, with JavaScript, SHALL remove the unsaved changes of that recipe kept in the owner's browser, and no other draft.

#### Scenario: Own draft dropped
- **WHEN** the owner has unsaved changes of `torta` and of `pasta`, and deletes `torta`
- **THEN** the slot of `torta` is gone and the slot of `pasta` stays

### Requirement: Drafts of an earlier recipe at the same address
Unsaved changes kept in a browser for a recipe since deleted SHALL NOT be restored in the edit of a new recipe at the same address: opening it SHALL show the stored recipe, without the note, and remove that slot.

#### Scenario: Another browser
- **WHEN** an editor has unsaved changes of `torta`, the owner deletes it, a new "Torta" is added and the editor opens its edit
- **THEN** the summary shows the new recipe without "Hai ripreso le modifiche non salvate.", and the old slot is gone

#### Scenario: Same recipe saved in the meantime
- **WHEN** unsaved changes are kept, someone else saves the same recipe and the edit is opened again
- **THEN** the changes are restored as before, and saving them answers HTTP 409
