## ADDED Requirements

### Requirement: Photo inbox import
The import SHALL shrink every photo of the photo inbox with the rules of "Photo shrinking" and "Photo size limit" and write it as `<id>.webp` in the same subfolder of `content/photos/`, replacing a `<id>.webp` that is there. The file in the inbox SHALL NOT be changed, renamed or deleted. A photo already in final form (see "Photo already shrunk") is copied unchanged.

#### Scenario: Large JPEG in the inbox
- **WHEN** `data/photos/recipes/lasagne.jpg` is a 4000×3000 JPEG, the recipe `lasagne` exists and the import runs
- **THEN** `content/photos/recipes/lasagne.webp` is a 1200×900 WebP without metadata, `recipe.photo` is `lasagne.webp` and `data/photos/recipes/lasagne.jpg` has the same bytes and modification time as before

#### Scenario: Ingredient photo
- **WHEN** `data/photos/ingredients/aglio.PNG` is an 800×600 PNG, the ingredient `aglio` exists and the import runs
- **THEN** `content/photos/ingredients/aglio.webp` is an 800×600 WebP and `ingredient.photo` is `aglio.webp`

#### Scenario: Final WebP in the inbox
- **WHEN** `data/photos/recipes/lasagne.webp` is a 1200×800 WebP of 90 KB with no metadata and the import runs
- **THEN** `content/photos/recipes/lasagne.webp` has exactly its bytes

#### Scenario: Replaces the tracked photo
- **WHEN** `content/photos/recipes/lasagne.webp` exists, `data/photos/recipes/lasagne.jpg` is newer and the import runs
- **THEN** `content/photos/recipes/lasagne.webp` is the shrunk new photo

### Requirement: Photo inbox skipped when up to date
The import SHALL skip a photo of the inbox, without reading or writing it, when `content/photos/<kind>/<id>.webp` exists and its modification time is not older than the inbox file's, so a second import changes no file. The skipped photo still gives the recipe or ingredient its `photo`.

#### Scenario: Second import
- **WHEN** the import runs twice on the same inbox
- **THEN** after the second run the bytes and modification time of every file in `content/photos/` are those left by the first

#### Scenario: Updated original
- **WHEN** the inbox file of `lasagne` is replaced by a newer different photo and the import runs again
- **THEN** `content/photos/recipes/lasagne.webp` is made from the new photo

#### Scenario: Skipped photo is not checked
- **WHEN** `content/photos/recipes/lasagne.webp` is newer than `data/photos/recipes/lasagne.jpg`, which is a too heavy image
- **THEN** the import reports no error for it and `recipe.photo` is `lasagne.webp`

### Requirement: Photo inbox checks
The photos of the inbox SHALL be checked as those of `content/photos/` (requirements "Photo id checks", "Photo file checks", "Unreadable photo", "Photo size limit"), each error naming the inbox file. An id with a photo in the inbox and a photo of a format other than `.webp` in `content/photos/` is also an error ("two photos"). On any error in the import no photo file is written.

#### Scenario: Orphan inbox photo
- **WHEN** `data/photos/recipes/carbonara.jpg` exists and there is no `content/recipes/carbonara.yaml`
- **THEN** the import reports an error naming `data/photos/recipes/carbonara.jpg`

#### Scenario: Inbox errors
- **WHEN** the inbox has `lasagne.heic`, an empty `aglio.jpg` and a photo too heavy after shrinking
- **THEN** the import reports one error for each, naming the inbox file, and writes nothing

#### Scenario: Two photos across folders
- **WHEN** `data/photos/recipes/lasagne.png` and `content/photos/recipes/lasagne.jpg` exist
- **THEN** the import reports one error for `lasagne` naming both files

#### Scenario: Error elsewhere
- **WHEN** a valid inbox photo exists and a recipe file has an error
- **THEN** the import fails and `content/photos/` has no new file
