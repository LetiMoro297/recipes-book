## ADDED Requirements

### Requirement: Photo shrinking
The import SHALL replace every photo with a WebP file named `<id>.webp` in the same folder, made so: the EXIF orientation applied, all metadata removed (EXIF with GPS, XMP, IPTC, ICC), the picture scaled down, keeping its proportions, so that its longest side is at most 1200 px (a smaller one is never enlarged), encoded as WebP with quality 80. The original file is deleted: no copy is kept.

#### Scenario: Large landscape JPEG
- **WHEN** `content/photos/recipes/lasagne.jpg` is a 4000×3000 JPEG and the import runs
- **THEN** `lasagne.jpg` no longer exists, `lasagne.webp` is a 1200×900 WebP and `recipe.photo` of `lasagne` is `lasagne.webp`

#### Scenario: Orientation applied
- **WHEN** an ingredient photo is a 4000×3000 JPEG whose EXIF orientation says "rotate 90°" (6)
- **THEN** after the import it is a WebP of 900×1200 that shows the picture upright and has no orientation

#### Scenario: Metadata removed
- **WHEN** a photo is a JPEG with EXIF GPS coordinates, an XMP packet and an ICC profile
- **THEN** after the import the WebP has none of EXIF, XMP, IPTC or ICC data

#### Scenario: Small photo not enlarged
- **WHEN** a photo is a 800×600 PNG
- **THEN** after the import it is a 800×600 WebP

#### Scenario: Quality 80
- **WHEN** a photo is imported
- **THEN** the WebP has exactly the bytes that the same library produces when encoding the same scaled picture with WebP quality 80

#### Scenario: Extension and case
- **WHEN** photos are named `a.JPG`, `b.jpeg` and `c.WEBP`
- **THEN** after the import the files are `a.webp`, `b.webp` and `c.webp` and no file with the old name remains

### Requirement: Photo already shrunk
A photo that is a `.webp` file (extension in lowercase) and really WebP by its content, whose longest side is at most 1200 px, with no metadata and at most 400 000 bytes SHALL be left untouched by the import: not re-encoded, bytes and modification time unchanged. So a second import changes no file.

#### Scenario: Second import
- **WHEN** the import runs twice on the same photos
- **THEN** after the second run the bytes and the modification time of every photo are the ones left by the first

#### Scenario: Photo already in the right form
- **WHEN** `lasagne.webp` is a 1200×800 WebP of 90 KB with no metadata
- **THEN** after the import its bytes are unchanged

#### Scenario: WebP with metadata
- **WHEN** `lasagne.webp` is a WebP with EXIF data
- **THEN** after the import it has no metadata, and is at most 1200 px on the longest side

#### Scenario: JPEG named .webp
- **WHEN** `lasagne.webp` is in fact a JPEG
- **THEN** after the import it is re-encoded as a real WebP, following the rules of "Photo shrinking"

### Requirement: Photo size limit
A photo still larger than 400 KB, that is 400 000 bytes, after shrinking SHALL be an import error naming the file, its size and the limit. A photo of exactly 400 000 bytes is accepted.

#### Scenario: Photo too heavy
- **WHEN** a photo is a 1200×900 image of random noise that is over 400 000 bytes as WebP quality 80
- **THEN** the import fails with an error naming the file, its size in bytes and the limit of 400 000 bytes

#### Scenario: Boundary
- **WHEN** the size check receives 400 000 bytes, and then 400 001 bytes
- **THEN** the first is accepted and the second is an error

### Requirement: Unreadable photo
A photo file that cannot be read as an image (empty, corrupted, or not an image) SHALL be an import error naming the file and saying it is not a readable image.

#### Scenario: Empty photo
- **WHEN** `content/photos/recipes/lasagne.jpg` is an empty file
- **THEN** the import reports an error for it saying it is not a readable image

#### Scenario: Text named as an image
- **WHEN** `content/photos/ingredients/aglio.png` contains plain text
- **THEN** the import reports an error for it saying it is not a readable image

### Requirement: Photo files change only without errors
When the import finds any error, in a photo or anywhere else, it SHALL NOT create, replace or delete any photo file. Shrinking happens, and its errors are reported, together with all the other checks; the files are written only when the whole import is free of errors, before the database is written.

#### Scenario: Error elsewhere
- **WHEN** a valid 4000×3000 `content/photos/recipes/lasagne.jpg` exists and a recipe file has an error
- **THEN** the import fails and `lasagne.jpg` is unchanged and `lasagne.webp` does not exist

#### Scenario: One bad photo
- **WHEN** one photo is too heavy and another is a valid large JPEG
- **THEN** the import fails with the error of the heavy one and the valid JPEG is unchanged

## MODIFIED Requirements

### Requirement: Photo checks
The import SHALL list the files of `<photos>/recipes/` and `<photos>/ingredients/` (hidden files ignored; a missing folder means no photo) and report as errors: a photo whose name without extension is not the id of an existing recipe (respectively ingredient) file; two photos of the same id, whatever their extensions (for example `lasagne.jpg` and `lasagne.png`, or `aglio.jpg` and `aglio.jpeg`; the error names both); a file whose extension is not `.jpg`, `.jpeg`, `.png` or `.webp` (for example `.heic` or `.gif`; the error lists the accepted ones); a folder inside a photo folder; any entry directly in `<photos>/` other than the two folders.

#### Scenario: Orphan photo
- **WHEN** `content/photos/recipes/carbonara.jpg` exists and there is no `content/recipes/carbonara.yaml`
- **THEN** the import reports an error for the photo (no recipe with that id)

#### Scenario: Photo of the other kind
- **WHEN** `content/photos/ingredients/lasagne.jpg` exists and only the recipe `lasagne` exists
- **THEN** the import reports an error for the photo

#### Scenario: Two photos for one id
- **WHEN** `content/photos/recipes/lasagne.jpg` and `content/photos/recipes/lasagne.png` exist, or `content/photos/ingredients/aglio.jpg` and `aglio.jpeg`
- **THEN** the import reports one error per id naming both files

#### Scenario: Wrong extension
- **WHEN** `content/photos/recipes/lasagne.heic` or `lasagne.gif` exists
- **THEN** the import reports an error for it listing the accepted extensions

#### Scenario: The `.jpeg` extension
- **WHEN** `content/photos/recipes/lasagne.jpeg` exists with the recipe `lasagne`
- **THEN** no error is reported and the stored `photo` is `lasagne.webp`

#### Scenario: Uppercase extension
- **WHEN** `content/photos/recipes/lasagne.JPG` exists with the recipe `lasagne`
- **THEN** no error is reported and the stored `photo` is `lasagne.webp`

#### Scenario: Photo in the wrong place
- **WHEN** `content/photos/lasagne.jpg` exists, directly under `content/photos/`
- **THEN** the import reports an error saying photos go in `recipes/` or `ingredients/`

### Requirement: All or nothing
When any error is found, the import SHALL NOT change the database. When none is found, it SHALL replace the content of the database, in one transaction, so that the content tables (`ingredient_category`, `course`, `tool`, `unit`, `ingredient`, `ingredient_month`, `ingredient_origin`, `ingredient_allergen`, `recipe`, `recipe_tool`, `recipe_ingredient`, `recipe_step`) hold exactly the content of the files and the photos found, and nothing else: rows of removed files, removed list entries and removed photos disappear. Ordered rows get consecutive positions from 0 in the written order. Importing twice the same files gives the same database. If writing fails, the transaction is rolled back and the failure is reported as an error. The migration history is never touched.

#### Scenario: Errors leave the database untouched
- **WHEN** a database filled by a successful import is imported again from files where one of fifty is invalid
- **THEN** the import fails and every content table has exactly the rows it had before

#### Scenario: First import
- **WHEN** valid files are imported into a migrated empty database
- **THEN** each file has its row and child rows, ids are the file names, `ingredient_category` and `course` positions follow the file order, and `PRAGMA foreign_key_check` is empty

#### Scenario: Removed content disappears
- **WHEN** after a successful import a recipe file, an ingredient file used by no remaining recipe, a unit entry no recipe uses and a photo are removed, and the import runs again
- **THEN** the recipe, its tools, lines and steps, the ingredient and its months, origins and allergens, the unit are gone, the recipe or ingredient that had the removed photo has `photo` null, and everything else is unchanged

#### Scenario: Edited content
- **WHEN** after a successful import a recipe file is changed (a different title, one step fewer, a renamed unit) and the import runs again
- **THEN** the database holds the new values and no leftover of the old ones

#### Scenario: Idempotent
- **WHEN** the import runs twice on the same valid files
- **THEN** both succeed and the content tables are identical after each

#### Scenario: Write failure
- **WHEN** a previous import filled the database and, during the next import, a write fails (a test trigger on `recipe_step` rejects inserts)
- **THEN** the import reports the failure and the content tables hold exactly their previous rows

#### Scenario: Photos set the column
- **WHEN** `content/photos/recipes/lasagne.png` and `content/photos/ingredients/pomodoro.webp` exist for existing files
- **THEN** after the import `recipe.photo` of `lasagne` is `lasagne.webp` and `ingredient.photo` of `pomodoro` is `pomodoro.webp`; other rows have null
