# content-add-save Specification

## Purpose
Defines `save`, the only code that writes content when a recipe or an ingredient is added: it writes the checked files (ingredients first, recipe last) without overwriting, undoes everything on failure, runs the import and tells where a photo can be dropped later. It also writes the shrunk photos given with the addition, and undoes them on failure. It does no git.
## Requirements
### Requirement: Single write seam
`save(check, db, paths, photos)` SHALL be the only code that creates content files. It takes an `ok` result of `checkAddition` and, optionally, the shrunk photos of its items, writes them and runs the import, and returns a `SaveResult`. Apart from the import's photo shrinking, no other module writes under the content or photos folder, and `save` performs no git operation.

#### Scenario: Recipe with its new ingredient
- **WHEN** `save` gets an `ok` result with `ingredients/peperoncino.yaml` then `recipes/<id>.yaml`, on a temporary content folder and database
- **THEN** both files exist with exactly the `text` of the result, and the result is `ok` with `saved` listing the ingredient first, then the recipe

#### Scenario: Nothing else written
- **WHEN** `save` succeeds
- **THEN** the only files created are the ones of the result and the photos given, no file is changed or deleted, and the working tree has no commit or git change made by `save`

### Requirement: Refusals before writing
`save` SHALL refuse, with `ok: false`, `step: 'check'` and an Italian message, anything that is not an `ok` check result, an `ok` result with `pending` ingredients, a result without files, and a file whose path is not `<contentPath>/<kind>s/<id>.yaml`. It SHALL touch nothing.

#### Scenario: Not an ok check
- **WHEN** `save` gets a check result that is not `ok`, `undefined`, or an object of another shape
- **THEN** the result is `ok: false`, step `check`, and the content folder and database are unchanged

#### Scenario: Pending ingredients
- **WHEN** the result is `ok` with `pending` holding `peperoncino`
- **THEN** the result is `ok: false`, step `check`, its message names `peperoncino`, and nothing is written

#### Scenario: Path outside the content folder
- **WHEN** a file's path is `<contentPath>/../x.yaml` or another folder than its kind's
- **THEN** the result is `ok: false`, step `check`, and nothing is written

### Requirement: Write order and exclusive creation
`save` SHALL write the files in the order given (the new ingredients first, the recipe last), each created exclusively, so that an existing file is never overwritten. The `recipes` or `ingredients` folder is created when missing.

#### Scenario: Order
- **WHEN** two ingredients and a recipe are saved
- **THEN** `saved` lists the two ingredients, then the recipe, and the recipe is written after both

#### Scenario: Id exists by now
- **WHEN** an `ok` result was checked, then `ingredients/peperoncino.yaml` is created by hand, then `save` runs
- **THEN** the result is `ok: false`, step `exists`, its message names `peperoncino`, the hand-made file keeps its text, and no file of this call remains

### Requirement: Undo on failure
If a write or the import fails, `save` SHALL remove every file this call created, and the folder it created, so the content folder is as before; it SHALL return `ok: false` with the failed `step` (`exists`, `write` or `import`) and an Italian message. Files it did not create are never removed. If a file cannot be removed, the message SHALL name the files that remain.

#### Scenario: Write fails on the second file
- **WHEN** the ingredient is written and then the recipe cannot be (its `recipes` path is a file)
- **THEN** the result is `ok: false`, step `write`, the ingredient file is removed, and the content folder equals its state before the call

#### Scenario: Folder created by the call
- **WHEN** the content folder has no `ingredients` folder and the call fails after creating it
- **THEN** the folder no longer exists

#### Scenario: Undo fails
- **WHEN** a failure happens and one created file cannot be removed
- **THEN** the message names that file, and the other files are removed

### Requirement: Import after writing
After writing, `save` SHALL run the existing `importContent` with the given paths (no copy of its logic), so the database shows the new content. Its result: `imported` has the recipe and ingredient counts of the whole content.

#### Scenario: Database shows the new content
- **WHEN** a recipe and a new ingredient are saved on a database holding the fixture content
- **THEN** the database has the new recipe and ingredient, and `imported` equals the counts the import reports

### Requirement: Import failure changes nothing
When the import reports errors or throws, `save` SHALL undo the files (see above) and return `ok: false`, step `import`, an Italian message, and in `errors` the import's own `ContentError` list unchanged. The database SHALL be as before, since the import replaces it all or not at all.

#### Scenario: Import reports errors
- **WHEN** a hand edit left an invalid file in the content folder after the check, then `save` runs
- **THEN** the result is `ok: false`, step `import`, `errors` equals what `importContent` reports for that folder, the new files are removed, and the database rows are as before

#### Scenario: Database write fails
- **WHEN** the database is not migrated (the import's transaction fails)
- **THEN** the result is `ok: false`, step `import`, `errors` holds the import's `database` error, and the new files are removed

#### Scenario: Photo error in the inbox
- **WHEN** a broken photo for the new id is in the photos inbox
- **THEN** the result is `ok: false`, step `import`, the files are removed and the database is unchanged

### Requirement: Expected failures never throw
`save` SHALL return a typed `SaveResult` for every expected failure (bad input, existing file, I/O error, import error) and never throw for them.

#### Scenario: All failure paths return
- **WHEN** each failure scenario above is run
- **THEN** `save` resolves, never rejects, and the `step` is the expected one

### Requirement: Photo folder of the saved items
Each saved entry SHALL carry `kind`, `id`, `path` and `photoFolder`, the folder `<photosInboxPath>/<kind>s` where a person can drop `<id>.<ext>` later. `save` SHALL NOT itself read, write, move or delete anything in the photos inbox.

#### Scenario: Where to drop the photo
- **WHEN** a recipe `pasta-al-limone` and an ingredient `limone` are saved without photos, with the photos inbox `data/photos`
- **THEN** their `photoFolder` are `data/photos/recipes` and `data/photos/ingredients`, and `save` created no photo file

### Requirement: Photos written with the content
`save` SHALL write each photo given, already in the import's final form, to `<photosPath>/<kind>s/<id>.webp` after the YAML files and before the import, created exclusively, making the missing folders. It SHALL refuse with step `check`, touching nothing, a photo whose kind and id are not those of a file of the result, or two for the same item. A photo file that already exists is the failure `exists`.

#### Scenario: Photos saved
- **WHEN** a recipe and its new ingredient are saved with a photo each and `photosPath` does not exist
- **THEN** `recipes/<id>.webp` and `ingredients/<id>.webp` exist there with exactly the bytes given, the database has both in the `photo` columns, and nothing is created in the inbox

#### Scenario: Photo of another item
- **WHEN** `save` gets a photo for the ingredient `aglio`, which is not among the files of the result
- **THEN** the result is `ok: false`, step `check`, and nothing is written

#### Scenario: Photo file that exists
- **WHEN** `<photosPath>/recipes/<id>.webp` exists before the call that saves that recipe with a photo
- **THEN** the result is `ok: false`, step `exists`, its message names the id, the existing photo keeps its bytes, and no file of this call remains

#### Scenario: Import fails after the photos
- **WHEN** a recipe is saved with a photo and the import reports an error in another file
- **THEN** the result is `ok: false`, step `import`, and the YAML file, the photo and the folders created by the call are gone

#### Scenario: Same photo in the inbox
- **WHEN** the inbox holds an older `recipes/<id>.jpg` and that recipe is saved with an uploaded photo
- **THEN** the stored photo has the bytes given and the inbox file is unchanged

