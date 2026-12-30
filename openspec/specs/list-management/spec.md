# list-management Specification

## Purpose
The owner keeps the lists of courses, ingredient categories, units and tools tidy from the site: renaming, merging, deleting and reordering their entries.
## Requirements
### Requirement: Only the owner manages the lists
The page `/gestione`, the pages of the entries below it and all their actions SHALL answer HTTP 404 to any signed-in user who is not the owner, whatever their level, and change nothing.

#### Scenario: Another user
- **WHEN** a user with the level `edit` requests `/gestione` and `/gestione/strumenti/padella`, and posts a move, a rename and a deletion
- **THEN** each answers HTTP 404 and the database is unchanged

#### Scenario: Owner
- **WHEN** the owner, whose stored level is `read`, requests the two pages
- **THEN** both answer HTTP 200

### Requirement: Management page
`/gestione`, titled "Gestione", SHALL show the lists "Portate", "Categorie degli ingredienti", "Unità di misura" and "Strumenti", in this order. Each entry SHALL show its name, a unit also its plural, how much it is used, and a link "Modifica" to its page. Courses and categories SHALL be in their own order, units and tools in alphabetical order.

#### Scenario: Rows
- **WHEN** the owner opens `/gestione` with the unit `cucchiaio` (plural `cucchiai`) on two lines of one recipe and on one line of another, the category "Verdura" with one ingredient and the tool "Ciotola" unused
- **THEN** the rows read "cucchiaio (cucchiai)" with "In 2 ricette", "Verdura" with "In 1 ingrediente" and "Ciotola" with "Non in uso"

#### Scenario: Order
- **WHEN** the tools "Padella", "Ciotola" and the courses "Primo", "Antipasto" are stored, the courses in this order
- **THEN** the page lists "Ciotola", "Padella" and "Primo", "Antipasto"

#### Scenario: Empty list
- **WHEN** no tool is stored
- **THEN** the section "Strumenti" says "Nessuna voce."

### Requirement: Deleted ingredients in a category's use
Deleted ingredients (capability `ingredient-delete`) SHALL count as uses of their category, on `/gestione`, on its page and in the confirmation, which SHALL say how many of them are deleted, also when all are. A category that only deleted ingredients use SHALL be a used one: deleting it needs a replacement.

#### Scenario: Some deleted
- **WHEN** the category "Verdura" has two ingredients, one of them deleted
- **THEN** its use reads "In 2 ingredienti, di cui 1 eliminato"

#### Scenario: All deleted
- **WHEN** both ingredients of "Verdura", or the only one of "Ortaggi", are deleted
- **THEN** the uses read "In 2 ingredienti, di cui 2 eliminati" and "In 1 ingrediente, di cui 1 eliminato", and each page has "Unisci o elimina"

### Requirement: Page of an entry
`/gestione/portate/<id>`, `/gestione/categorie/<id>`, `/gestione/unita/<id>` and `/gestione/strumenti/<id>` SHALL show the entry with its use, the form to rename it and the button to delete it. An unknown list or id SHALL answer HTTP 404, also to a posted action.

#### Scenario: Unit
- **WHEN** the owner opens `/gestione/unita/cucchiaio`
- **THEN** the fields "Nome" and "Plurale" hold "cucchiaio" and "cucchiai", with "Salva"

#### Scenario: Other list
- **WHEN** the owner opens `/gestione/portate/primo`
- **THEN** there is the field "Nome" with "Primo" and no "Plurale"

#### Scenario: Unknown
- **WHEN** `/gestione/portate/nope` and `/gestione/altro/primo` are requested, and a rename is posted to the first
- **THEN** each answers HTTP 404 and nothing is written

### Requirement: Renaming an entry
"Salva" SHALL store the name, and for a unit the plural, cleaned as in `list-entries` ("Cleaned entries"), and answer 303 to `/gestione`. Every recipe and ingredient that uses the entry SHALL show the new name at once. The entry SHALL keep its id and its uses. A blank plural SHALL leave the unit without one.

#### Scenario: Tool
- **WHEN** the owner renames "Padella" to `  padella  antiaderente `
- **THEN** the answer is 303 to `/gestione` and the recipes that used it show "Padella antiaderente"

#### Scenario: Plural
- **WHEN** the owner gives `spicchio` the plural ` Spicchi `, and clears the plural of `fetta`
- **THEN** a recipe line with 2 of the first reads "2 spicchi", and one with 2 of the second "2 fetta"

#### Scenario: Only case or accents
- **WHEN** the owner renames "Caffe" to "Caffè"
- **THEN** it is saved: an entry is never a duplicate of itself

#### Scenario: Old name free again
- **WHEN** "Padella" was renamed to "Tegame" and a recipe is saved with the new tool "Padella"
- **THEN** both exist, and the recipes of "Tegame" are unchanged

### Requirement: Refused names
A name that is blank, has no letter or digit or is over the text limit, or a plural over the limit, SHALL be refused with HTTP 400, an Italian error by the form and the typed values kept. Nothing SHALL be written.

#### Scenario: Wrong names
- **WHEN** the owner posts a blank name, `!!!` and a name of 5001 characters
- **THEN** each answers HTTP 400 with an error, and the entry is unchanged

### Requirement: Renaming makes no duplicates
A name or a plural equal to the name or plural of another entry of the same list, ignoring case, spaces and accents, SHALL be refused with HTTP 400 and an error that names that entry and suggests merging. The same name in another list SHALL be accepted.

#### Scenario: Equal name
- **WHEN** the owner renames "Primo" to ` sécondo ` with the course "Secondo" stored
- **THEN** the error is "«Secondo» è già in elenco: scegli un altro nome, oppure unisci le due voci.", and nothing is written

#### Scenario: Plural of another unit
- **WHEN** the owner renames `fetta` to `Cucchiai`, or gives it the plural `cucchiaio`, with `cucchiaio` (plural `cucchiai`) stored
- **THEN** both are refused, naming "cucchiaio"

### Requirement: Confirmation before deleting an entry
The delete button SHALL delete nothing by itself: it SHALL open a confirmation that names the entry and says it cannot be undone, with "Annulla" focused. The button SHALL read "Elimina" for an unused entry and "Unisci o elimina" for a used one. "Annulla", Esc or a click outside SHALL close it and change nothing. It SHALL work without JavaScript.

#### Scenario: Unused
- **WHEN** the owner presses "Elimina" on the page of the unused tool "Ciotola"
- **THEN** the confirmation shows "Eliminare «Ciotola»?", "Non si può annullare.", "Sì, elimina" and "Annulla", and no choice of a replacement

#### Scenario: Used
- **WHEN** the owner presses "Unisci o elimina" on the page of `cucchiaio`, used in 2 recipes
- **THEN** the confirmation shows "Eliminare «cucchiaio»?", "In 2 ricette: scegli la voce che prende il suo posto.", a choice "Al suo posto" with the other units and none selected, "Le quantità non cambiano.", "Non si può annullare.", "Sì, sostituisci ed elimina" and "Annulla"

#### Scenario: Nothing to replace it with
- **WHEN** the owner opens the page of the only course, used in a recipe
- **THEN** there is no delete button, and the page says "È in uso ed è l'unica voce dell'elenco: per eliminarla serve un'altra voce che prenda il suo posto."

### Requirement: Deleting an unused entry
Confirming the deletion of an entry nothing uses SHALL remove it and answer 303 to `/gestione`. The other entries SHALL keep their order.

#### Scenario: Deleted
- **WHEN** the owner confirms the deletion of the unused course "Secondo" between "Primo" and "Dolce"
- **THEN** the answer is 303 to `/gestione`, the wizard offers "Primo" then "Dolce", and "Secondo" can be added again from the wizard

#### Scenario: Deleted twice
- **WHEN** the same deletion is posted again
- **THEN** the answer is HTTP 404 and nothing is written

### Requirement: Replacing or merging an entry
Confirming the deletion of a used entry SHALL give the chosen entry of the same list to every recipe and ingredient that used the deleted one, whoever added them, and remove the deleted one: all or nothing, with 303 to `/gestione`. The chosen entry's name, plural and position SHALL not change, and neither SHALL quantities.

#### Scenario: Units merged
- **WHEN** `cucchiaione` is deleted choosing `cucchiaio`, with a line "2 cucchiaione" in a recipe
- **THEN** the line reads "2 cucchiai", and `cucchiaione` is no longer in the list or in the wizard

#### Scenario: Category and course
- **WHEN** the category "Ortaggi" is deleted choosing "Verdura", and the course "Primi" choosing "Primo"
- **THEN** the ingredients of the first are in "Verdura" and the recipes of the second have the course "Primo"

#### Scenario: Category of a deleted ingredient only
- **WHEN** "Ortaggi", used only by the deleted `zucca`, is deleted without a replacement, then choosing "Verdura", and "Zucca" is then added again with the category "Verdura"
- **THEN** the first answers HTTP 400 and writes nothing; the second moves `zucca`, still deleted, to "Verdura" and removes "Ortaggi"; the addition restores `zucca`

#### Scenario: Recipe with both tools
- **WHEN** "Pentolone" is deleted choosing "Pentola", and a recipe has the tools "Pentolone", "Forno", "Pentola" in this order
- **THEN** the recipe has "Pentola", "Forno"

#### Scenario: Failed write
- **WHEN** the write of a replacement fails
- **THEN** the answer is HTTP 500, every use is as before, the entry exists and the log has no new entry

### Requirement: Replacement checked by the server
A deletion SHALL be refused with HTTP 400 and an Italian error, writing nothing, when the entry is used and no replacement is given, also if it became used after the page was opened, or when the replacement is the entry itself or not in the same list.

#### Scenario: Used in the meantime
- **WHEN** the owner opens the page of an unused tool, someone saves a recipe with it, and the owner confirms the deletion
- **THEN** the answer is HTTP 400 with "Scegli la voce che prende il suo posto.", the page now offers the choice, and the recipe keeps its tool

#### Scenario: Wrong replacement
- **WHEN** the owner posts the deletion of the used `cucchiaio` with the replacement `cucchiaio`, `nope` and the course `primo`
- **THEN** each answers HTTP 400 and the database is unchanged

### Requirement: Reordering courses and categories
Each course and category SHALL have the buttons "Su" and "Giù", which move it by one place; the first has "Su" disabled and the last "Giù". The wizard SHALL offer the entries in the new order. Units and tools SHALL have no such buttons. It SHALL work without JavaScript, and every button SHALL have an accessible name with the entry's name.

#### Scenario: Move
- **WHEN** the courses are "Antipasto", "Primo", "Secondo" and the owner presses "Giù" on "Antipasto"
- **THEN** `/gestione` and the course question of the wizard list "Primo", "Antipasto", "Secondo"

#### Scenario: After a deletion
- **WHEN** the course between two others was deleted and the owner presses "Su" on the one after it
- **THEN** the two swap with that one press

#### Scenario: Nothing to move
- **WHEN** hand-built requests move the first course up, a tool down, a course that does not exist and a course in the direction "left"
- **THEN** the first changes nothing and shows no error, the tool and the direction answer HTTP 400, the unknown course HTTP 404, and the database is unchanged

### Requirement: Open drafts with a deleted entry
Saving an addition or an edit whose answers use an entry deleted in the meantime SHALL be refused with HTTP 400, with an error on that question, writing nothing and keeping the draft. Managing the lists SHALL NOT make an open edit conflict: one that uses only entries still present SHALL be saved.

#### Scenario: Entry gone
- **WHEN** someone has an open edit of a recipe with the tool "Pentolone", the owner merges it into "Pentola" and the edit is saved
- **THEN** the answer is HTTP 400 with an error on the tools question and the recipe keeps "Pentola"; after choosing "Pentola" the save succeeds

#### Scenario: Entry renamed or another one gone
- **WHEN** an edit of a recipe is open, the owner renames its course and merges two units it does not use, and the edit is saved
- **THEN** it is saved, with the renamed course

### Requirement: Readable management pages
The pages SHALL follow the paper cookbook look, without overflow at 360 pixels, and each "Modifica" link SHALL have an accessible name with the entry's name.

#### Scenario: Names of the controls
- **WHEN** the HTML of `/gestione` with the course "Primo" is read
- **THEN** its "Su", "Giù" and "Modifica" have the accessible names "Sposta su Primo", "Sposta giù Primo" and "Modifica Primo"

#### Scenario: Look (manual)
- **WHEN** `/gestione` and the page of a used unit with a long name are opened at 360 and 1280 pixels, and the confirmation is opened
- **THEN** nothing overflows and the rows are easy to tell apart; manual step in `docs/manual-steps.md`

