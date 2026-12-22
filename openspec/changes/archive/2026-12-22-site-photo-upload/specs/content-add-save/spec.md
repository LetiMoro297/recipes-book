## RENAMED Requirements

- FROM: `### Requirement: Photos are returned, not handled`
- TO: `### Requirement: Photo folder of the saved items`

## MODIFIED Requirements

### Requirement: Single write seam
`save(check, db, paths, photos)` SHALL be the only code that creates content files. It takes an `ok` result of `checkAddition` and, optionally, the shrunk photos of its items, writes them and runs the import, and returns a `SaveResult`. Apart from the import's photo shrinking, no other module writes under the content or photos folder, and `save` performs no git operation.

#### Scenario: Recipe with its new ingredient
- **WHEN** `save` gets an `ok` result with `ingredients/peperoncino.yaml` then `recipes/<id>.yaml`, on a temporary content folder and database
- **THEN** both files exist with exactly the `text` of the result, and the result is `ok` with `saved` listing the ingredient first, then the recipe

#### Scenario: Nothing else written
- **WHEN** `save` succeeds
- **THEN** the only files created are the ones of the result and the photos given, no file is changed or deleted, and the working tree has no commit or git change made by `save`

### Requirement: Photo folder of the saved items
Each saved entry SHALL carry `kind`, `id`, `path` and `photoFolder`, the folder `<photosInboxPath>/<kind>s` where a person can drop `<id>.<ext>` later. `save` SHALL NOT itself read, write, move or delete anything in the photos inbox.

#### Scenario: Where to drop the photo
- **WHEN** a recipe `pasta-al-limone` and an ingredient `limone` are saved without photos, with the photos inbox `data/photos`
- **THEN** their `photoFolder` are `data/photos/recipes` and `data/photos/ingredients`, and `save` created no photo file

## ADDED Requirements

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
