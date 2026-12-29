# ingredient-delete Specification

## Purpose
The owner deletes an ingredient from the site; the recipes that used it say that it is missing until an ingredient of the same name is created again.
## Requirements
### Requirement: Who can delete an ingredient
Only the owner SHALL be able to delete an ingredient. For any other signed-in user, whatever their level, the ingredient page SHALL have no delete button or confirmation, and posting `?/delete` to it SHALL answer HTTP 404 and change nothing.

#### Scenario: Button
- **WHEN** `/ingredienti/aglio` is requested by users with the levels `read`, `add` and `edit`, and by the owner
- **THEN** only the owner's HTML has "Elimina" and the confirmation

#### Scenario: Posted without being the owner
- **WHEN** a user with the level `edit` posts to `/ingredienti/aglio?/delete`
- **THEN** the answer is HTTP 404 and the database is unchanged

### Requirement: Confirmation before deleting an ingredient
"Elimina", at the end of the ingredient page, SHALL delete nothing by itself: it SHALL open a confirmation naming the ingredient, with "Sì, elimina l'ingrediente" and "Annulla". It SHALL work without JavaScript. "Annulla", Esc or a click outside SHALL close it and change nothing.

#### Scenario: Unused ingredient
- **WHEN** the owner presses "Elimina" on an ingredient "Zenzero" that no recipe uses
- **THEN** the confirmation shows "Eliminare «Zenzero»?", "Non si può annullare." and the two buttons, with "Annulla" focused, and no warning

#### Scenario: Not confirmed
- **WHEN** the owner presses "Annulla"
- **THEN** the confirmation closes and the database is unchanged

### Requirement: Warning when recipes use the ingredient
When recipes use the ingredient, the confirmation SHALL warn, in the same pop-up, "Attenzione: N ricette usano questo ingrediente e risulteranno incomplete." (with one recipe: "Attenzione: 1 ricetta usa questo ingrediente e risulterà incompleta."), N counting each recipe once. It SHALL show this instead of "Non si può annullare.".

#### Scenario: Two recipes, one with two lines
- **WHEN** the owner presses "Elimina" on an ingredient used by two recipes, on two lines of one of them
- **THEN** the confirmation says "Attenzione: 2 ricette usano questo ingrediente e risulteranno incomplete."

### Requirement: Deleting an ingredient
Confirming SHALL delete the ingredient with its log entry, all or nothing, and answer 303 to `/ingredienti`. Unused by any recipe, it SHALL be removed with its months, origin, allergens and photo. Used, it SHALL stay as a deleted ingredient: same id, name and answers, photo removed. Recipes SHALL NOT change.

#### Scenario: Unused
- **WHEN** the owner deletes `zenzero`, used by no recipe, which has months, an origin and a photo
- **THEN** no row of `zenzero` is left in the ingredient tables, and its page answers HTTP 404

#### Scenario: Used
- **WHEN** the owner deletes `aglio`, which has a photo and is used by `pasta`
- **THEN** `aglio` is stored as deleted without photo, the lines of `pasta` are unchanged and `/foto/ingredienti/aglio` answers HTTP 404

#### Scenario: Unknown or already deleted
- **WHEN** the owner posts `?/delete` to an unknown ingredient, or to a deleted one
- **THEN** the answer is HTTP 404 and nothing is written

#### Scenario: Failed write
- **WHEN** the write of a deletion fails
- **THEN** the answer is HTTP 500, the ingredient is whole and the log has no new entry

### Requirement: The deleted ingredient is not offered
A deleted ingredient SHALL NOT be listed on `/ingredienti` nor offered by the wizard for an ingredient line, and `/modifica/ingrediente/<id>` and its screens SHALL answer HTTP 404. A recipe addition posted with a line that names its id, not creating it, SHALL be refused as an unknown ingredient.

#### Scenario: Not offered
- **WHEN** `aglio` is deleted and a user adds a recipe line
- **THEN** "Aglio" is not among the suggestions

#### Scenario: Draft from before the deletion
- **WHEN** an addition that chose `aglio` before its deletion is saved
- **THEN** the save is refused on that line and nothing is written

### Requirement: Missing ingredient screen
`/ingredienti/<id>` of a deleted ingredient SHALL answer HTTP 200 with a red page whose heading is "Ingrediente mancante!", followed by the ingredient's name. It SHALL show nothing else of the ingredient: no photo, data, list of recipes, "Modifica" or "Elimina".

#### Scenario: Red screen
- **WHEN** the deleted `aglio` is opened from the line of a recipe that uses it
- **THEN** the page is red, shows "Ingrediente mancante!" and "Aglio", and no cost, season, allergens or buttons

### Requirement: Recipe with a missing ingredient
A recipe using a deleted ingredient SHALL keep its lines, shopping list and card ingredient names with that name, linked to its page. The recipe page SHALL show at its top "Manca un ingrediente: <name>." or "Mancano degli ingredienti: <name>, <name>.", each once, in Italian alphabetical order. It is in the server HTML.

#### Scenario: One missing on two lines
- **WHEN** `aglio`, on two lines of `pasta`, is deleted and `/ricette/pasta` is requested
- **THEN** its top says "Manca un ingrediente: Aglio." and both lines still show "Aglio" with their quantity

#### Scenario: Two missing
- **WHEN** `olio` and `aglio` of `pasta` are deleted
- **THEN** it says "Mancano degli ingredienti: Aglio, Olio."

### Requirement: Diet and allergens without the missing ingredient
With a missing ingredient, the diet, allergens and incomplete-allergens warning of a recipe SHALL be computed from its other ingredients only. When none is left, the diet SHALL be `none` and there SHALL be no allergen and no diet badge.

#### Scenario: Missing meat and milk
- **WHEN** a recipe of "Guanciale" (diet `none`), "Latte" (`milk`) and "Pasta" (`vegan`, `gluten`) loses "Guanciale" and "Latte"
- **THEN** its diet is `vegan` and its allergens are only "Glutine"

#### Scenario: Nothing left
- **WHEN** the only ingredient of a recipe is deleted
- **THEN** its diet is `none`, with no badge and no allergen

### Requirement: Warning triangle
With a missing ingredient, the recipe page SHALL show a triangle with "!", named "Può essere incompleto: manca un ingrediente", beside the diet badge and beside the "Allergeni" label; the card SHALL show it beside "Allergeni". Each SHALL be there also when there is no badge or no allergen to show.

#### Scenario: Nothing to show
- **WHEN** a recipe whose remaining ingredients give diet `none` and no allergen is opened
- **THEN** the page shows the triangle where the badge goes and after the label "Allergeni"

#### Scenario: Complete recipe
- **WHEN** a recipe with no missing ingredient is opened
- **THEN** it has no triangle and no missing warning

### Requirement: Light red card
In the schedario, the tab and the index card of a recipe with a missing ingredient SHALL be light red instead of their diet colours, with text contrast of at least 4.5:1, and carry `data-missing`.

#### Scenario: Schedario
- **WHEN** one of two vegan recipes has a missing ingredient and `/schedario` is opened
- **THEN** its tab and card are light red, and the other recipe's are green

### Requirement: Editing a recipe with a missing ingredient
The edit of such a recipe SHALL keep the line with its name, marked with the triangle on the list and summary screens, and saving SHALL keep it. Its ingredient screen confirmed unchanged SHALL keep it. The deleted ingredient SHALL NOT be suggested, also there.

#### Scenario: Other changes saved
- **WHEN** an editor changes the title of `pasta`, whose `aglio` is deleted, and saves
- **THEN** the save succeeds and the line still refers to `aglio`, still deleted

#### Scenario: Screen passed through
- **WHEN** the editor opens the ingredient screen of that line and presses "Avanti" without typing
- **THEN** the line is unchanged and no ingredient is to be created

#### Scenario: Added line removed
- **WHEN** in the edit of `pasta`, whose `aglio` is deleted, a second line types "Aglio" and is then removed
- **THEN** the first line is missing again, no ingredient is to be created, and saving keeps `aglio` deleted

#### Scenario: Line replaced
- **WHEN** the editor replaces "Aglio" with "Cipolla" and saves
- **THEN** the recipe has no missing ingredient

### Requirement: Restoring by the same name
Creating an ingredient whose name is that of a deleted one, ignoring case, accents and punctuation, alone or as a new ingredient of a recipe, SHALL restore it: same id, not deleted, name and every answer as just given, photo only the one sent. The recipes that used it SHALL show it as present again.

#### Scenario: Added alone
- **WHEN** `aglio` is deleted and a user adds the ingredient "aglio" with diet `vegan`
- **THEN** there is one `aglio`, named "aglio", with the new answers, the answer leads to `/ingredienti/aglio` and `pasta` has no warning

#### Scenario: New in a recipe
- **WHEN** a recipe is saved with a new ingredient "Aglio" while `aglio` is deleted
- **THEN** `aglio` is restored and the new recipe's line refers to it

#### Scenario: Restored from the recipe that misses it
- **WHEN** in the edit of `pasta` a second line types "Aglio", its questions are answered and the recipe is saved
- **THEN** `aglio` is restored and both lines refer to it

### Requirement: A renamed ingredient is restored by its last name
A deleted ingredient that had been renamed SHALL be restored only by its last name, keeping its id. Its old name SHALL stay taken.

#### Scenario: Last name
- **WHEN** `pomodoro`, renamed "Pomodorino" and then deleted, is created again as "Pomodorino" with a photo
- **THEN** the ingredient `pomodoro` is restored as "Pomodorino" with that photo

#### Scenario: Old name
- **WHEN** "Pomodoro" is created while it is deleted
- **THEN** the save is refused with `L'id "pomodoro" esiste già: scegli un altro nome.`

#### Scenario: Rename to a deleted name
- **WHEN** another ingredient is renamed "Pomodorino"
- **THEN** the save is refused because the name exists

### Requirement: Restoring twice
When two saves restore the same ingredient, only the first SHALL write; the second SHALL write nothing, its recipe included, and say that the ingredient was just added.

#### Scenario: Restored in the meantime
- **WHEN** `aglio` is restored between the check of a save that restores it and its write
- **THEN** the second save is refused with HTTP 400 and the first one's answers stay

### Requirement: Old edits of a deleted ingredient
Saving an edit of an ingredient deleted in the meantime SHALL answer HTTP 404 and write nothing, also when it was then restored, or added again after its removal. Unsaved changes kept in a browser SHALL NOT be restored onto the new one; the owner's own SHALL be removed on confirming the deletion.

#### Scenario: Saved after the deletion
- **WHEN** an edit of `aglio` is open, `aglio` is deleted and the edit is saved
- **THEN** the answer is HTTP 404 and nothing is written

#### Scenario: Restored or added again
- **WHEN** an edit of an ingredient stored before this change is open, the ingredient is deleted and created again, and the old edit is saved
- **THEN** the answer is HTTP 404 and the new ingredient is unchanged

#### Scenario: Kept draft
- **WHEN** an editor with unsaved changes of `aglio` opens its edit after it was deleted and created again
- **THEN** the summary shows the stored ingredient, without the note of restored changes, and the old slot is gone

