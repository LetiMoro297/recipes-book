# content-add-save Specification

## Purpose
Defines how an added recipe or ingredient is saved to the database: all or nothing, with its photos and an entry in the activity log. No content file is written.
## Requirements
### Requirement: Addition saved in the database
Saving an addition SHALL write to the database the recipe with its tools, lines and steps in the order of the draft, and each ingredient it creates or restores with its months, origin and allergens. Texts are stored trimmed, skipped optional answers as null, groups only for a list that is grouped. The rows SHALL be the ones the first load would write for the same content, except the `version` of recipes and ingredients (capability `recipe-schema`).

#### Scenario: Recipe with a new ingredient
- **WHEN** a recipe "Torta al limone" with the lines `aglio` 2 `g` and the new "Peperoncino" and two steps is saved
- **THEN** the database has the recipe `torta-al-limone`, its two lines and two steps in order and the ingredient `peperoncino`, and `/schedario`, `/ricette/torta-al-limone` and `/ingredienti/peperoncino` show them at the next request

#### Scenario: Ingredient alone
- **WHEN** the ingredient "Zenzero" with the months 11 and 12 and the origins `CN`, `IN` is saved
- **THEN** the database has `zenzero` with those months and the origins in that order, and no recipe is added

#### Scenario: Same rows as the first load
- **WHEN** a draft with every optional answer, groups on both lists and texts with spaces around them is saved, and the YAML of the same draft is loaded into another empty database
- **THEN** the rows of the added items are equal in the two databases, their `version` aside

#### Scenario: Groups not used
- **WHEN** a recipe with `lines_grouped: false` is posted with a `group` on a line
- **THEN** the stored line has no group

### Requirement: All or nothing save
A save SHALL write everything (content, photos and log entry) or nothing. When the write fails for a reason other than a conflict, the answer SHALL be HTTP 500 with "Il salvataggio non è riuscito: non è stato salvato nulla. Riprova.".

#### Scenario: Failure in the middle
- **WHEN** a recipe with a new ingredient and a photo is saved and the database refuses the last statement of the write
- **THEN** the answer is HTTP 500 with that error, and no row of any table has changed

### Requirement: Conflict with another save
When someone else adds the same recipe or ingredient between the check and the write, the save of an addition SHALL write nothing and answer HTTP 400 with the errors of a new check, not a generic failure. An addition SHALL never overwrite anything existing, except to restore a deleted ingredient (capability `ingredient-delete`); saving an edit is in capability `recipe-edit`.

#### Scenario: Same recipe at the same time
- **WHEN** two users who can add save a recipe with the same title at the same moment
- **THEN** one gets 303 and the other HTTP 400 with the error that the id already exists, linked to the title, and the stored recipe is wholly the first one's

#### Scenario: Same new ingredient at the same time
- **WHEN** the new ingredient "Peperoncino" of a recipe is added by someone else after the check
- **THEN** the answer is HTTP 400 with `"Peperoncino" è appena stato aggiunto da qualcun altro: salva di nuovo per usarlo.`, and saving the same draft again answers 303 with the recipe using the existing `peperoncino`, unchanged

### Requirement: Photos saved with the content
A save SHALL accept an optional photo for the item and for each ingredient it creates or restores, and store it so that the photo route serves exactly the bytes received. A missing or empty photo entry saves the item without a photo. A photo for anything else, an existing ingredient included, SHALL be ignored.

#### Scenario: Recipe and new ingredient with photos
- **WHEN** a valid "Torta al limone" with the new "Peperoncino" is posted with a JPEG for each
- **THEN** the answer is 303, and `/foto/ricette/torta-al-limone` and `/foto/ingredienti/peperoncino` answer HTTP 200 with those bytes; the recipe page and the ingredient page show the photo

#### Scenario: No photo
- **WHEN** a valid draft is posted with no photo entry, and another with the empty entry a browser sends for an unselected file
- **THEN** both are saved without a photo, and their photo addresses answer HTTP 404

#### Scenario: Photo of something else
- **WHEN** a recipe is posted with a photo for the existing ingredient `aglio` and one for the unknown `zzz`
- **THEN** the recipe is saved, and the photo of `aglio` is unchanged

### Requirement: Received photos are checked
The server SHALL refuse the whole save, with HTTP 400 and nothing written, when a photo of the addition is not a JPEG by its content or is over 400 000 bytes. Each such photo gives the error `<label>: la foto non è valida. Toglila e sceglila di nuovo.`, `<label>` being the label of its control.

#### Scenario: Not a JPEG
- **WHEN** a valid recipe is posted with a text file named `a.jpg` and the type `image/jpeg`
- **THEN** the answer is HTTP 400 with the error starting with "Foto della ricetta:", and the database is unchanged

#### Scenario: At the limit
- **WHEN** a JPEG of 400 000 bytes, and then one of 400 001, is posted
- **THEN** the first is saved and the second is refused with that error

### Requirement: Author of a saved recipe
The server SHALL set the `author` of a recipe saved from the site to the first name of the signed-in user, never taking it from the request: the given name Google sent at the last sign-in; without one, the first word of the user's name. A value that is empty or contains `@` is not usable; with neither usable, the author SHALL be `Utente senza nome`.

#### Scenario: Given name from Google
- **WHEN** a user who signed in with the given name `Maria Grazia` and the name `Maria Grazia Rossi` saves a recipe
- **THEN** the recipe has `author` `Maria Grazia`

#### Scenario: No given name
- **WHEN** a user with no stored given name and the name `Anna Rossi` saves a recipe
- **THEN** the recipe has `author` `Anna`

#### Scenario: Forged author
- **WHEN** the posted draft of a user with the given name `Anna` also has `author: 'Qualcun altro'`
- **THEN** the recipe has `author` `Anna`

#### Scenario: No usable name
- **WHEN** a user with no stored given name and the name `anna@example.com` saves a recipe
- **THEN** the recipe has `author` `Utente senza nome`

### Requirement: The site writes no content file
Adding from the site SHALL NOT write any file.

#### Scenario: No file written
- **WHEN** a recipe and an ingredient are added with photos
- **THEN** the content and photos folders are unchanged

#### Scenario: Restart
- **WHEN** a recipe is added and the site is stopped and started again with `npm run dev`
- **THEN** the recipe is still there

### Requirement: Allergen declaration saved
Saving SHALL store an ingredient answered "Nessuno" with `no_allergens` true and no allergen row, and one answered with allergens with their rows and `no_allergens` false.

#### Scenario: Two new ingredients of a recipe
- **WHEN** a recipe is saved whose new ingredients answer "Nessuno" and "Latte"
- **THEN** the first has `no_allergens` true and no allergen row, the second has `no_allergens` false and the row `milk`

