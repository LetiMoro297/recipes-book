## MODIFIED Requirements

### Requirement: Photo file checks
The import SHALL also report as errors: a file in a photo folder whose extension is not exactly `.webp`; a photo over 400 000 bytes; a folder inside a photo folder; any entry directly in `<photos>/` other than the two folders. It SHALL NOT decode the photos.

#### Scenario: Wrong extension
- **WHEN** `content/photos/recipes/lasagne.jpg` or `lasagne.heic` exists
- **THEN** the import reports an error for it saying the extension must be `.webp`

#### Scenario: The `.jpeg` extension
- **WHEN** `content/photos/recipes/lasagne.jpeg` exists with the recipe `lasagne`
- **THEN** the import reports the same error for it

#### Scenario: Uppercase extension
- **WHEN** `content/photos/recipes/lasagne.WEBP` exists with the recipe `lasagne`
- **THEN** the import reports the same error for it

#### Scenario: Photo too big
- **WHEN** `content/photos/recipes/lasagne.webp` is 400 001 bytes and the recipe `lasagne` exists
- **THEN** the import reports an error for it saying the limit of 400 000 bytes, and nothing is written

#### Scenario: Photo at the limit
- **WHEN** the same photo is 400 000 bytes
- **THEN** the import succeeds

#### Scenario: Photo in the wrong place
- **WHEN** `content/photos/lasagne.webp` exists, directly under `content/photos/`
- **THEN** the import reports an error saying photos go in `recipes/` or `ingredients/`

### Requirement: First load holds exactly the content
After the first import without errors the content tables (`ingredient_category`, `course`, `tool`, `unit`, `ingredient`, `ingredient_month`, `ingredient_origin`, `ingredient_allergen`, `ingredient_photo`, `recipe`, `recipe_tool`, `recipe_ingredient`, `recipe_step`, `recipe_photo`) SHALL hold exactly the content of the files and the photos found, and nothing else. Ordered rows get consecutive positions from 0 in the written order.

#### Scenario: First import
- **WHEN** valid files are imported into a migrated empty database
- **THEN** each file has its row and child rows, ids are the file names, `ingredient_category` and `course` positions follow the file order, and `PRAGMA foreign_key_check` is empty

#### Scenario: Photos set the column
- **WHEN** `content/photos/recipes/lasagne.webp` and `content/photos/ingredients/pomodoro.webp` exist for existing files
- **THEN** after the import `recipe.photo` of `lasagne` is `lasagne.webp`, `ingredient.photo` of `pomodoro` is `pomodoro.webp`, other rows have null, and `recipe_photo` and `ingredient_photo` hold only those two, each with the bytes of its file

#### Scenario: Repository content
- **WHEN** the repository's `content/` is imported into an empty database
- **THEN** it succeeds, with one recipe per file of `content/recipes/`, one ingredient per file of `content/ingredients/`, and a `photo` and a photo row for each file of `content/photos/`
