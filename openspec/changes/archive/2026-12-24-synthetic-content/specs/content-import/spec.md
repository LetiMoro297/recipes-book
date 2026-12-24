## MODIFIED Requirements

### Requirement: Import command
`node scripts/import-content.ts` SHALL apply the pending migrations, load the folders of `CONTENT_PATH` and `PHOTOS_PATH` into the D1 database of `D1_STATE_PATH`, and exit with code 0 on success (printing one line with the number of recipes and ingredients imported) or with a non-zero code on any error (printing the errors as above). It SHALL never write in those two folders.

#### Scenario: Success
- **WHEN** `node scripts/import-content.ts` is run on a new `D1_STATE_PATH` with valid fixtures of two recipes and three ingredients
- **THEN** it exits with code 0, prints a line saying 2 recipes and 3 ingredients were imported, the database has them, and the files of both folders have the same bytes and modification times

#### Scenario: Failure
- **WHEN** `node scripts/import-content.ts` is run on invalid files with an empty database
- **THEN** it exits with a non-zero code, prints every error on the standard error and the content tables are still empty

### Requirement: Group checks
The import SHALL report as an error, on the line of the offending line or step: an ingredient line without `group` in a recipe where another line has one; a plain-text step in a recipe where another step has a group; in a step written as a mapping, a missing `group` or `text`, an unknown field, or an empty `group` or `text`. The error for an ungrouped line or plain step says that, when one line (or step) has a group, every one needs it.

#### Scenario: Ungrouped line among grouped ones
- **WHEN** a recipe has three ingredient lines, the first and the third with a `group` and the second, starting on line 14, without
- **THEN** the import reports one error, for that recipe file and line 14, saying that every ingredient line needs a group when one has it

#### Scenario: Plain step among grouped ones
- **WHEN** a recipe has the steps `{group: Impasto, text: Impastare.}` and, on line 22, the plain text `Infornare.`
- **THEN** the import reports one error, for that recipe file and line 22, saying that every step needs a group when one has it

#### Scenario: Step mapping with a missing field
- **WHEN** one step is the mapping `{group: Impasto}` and another the mapping `{text: Infornare.}`
- **THEN** the import reports the missing `text` of the first and the missing `group` of the second

#### Scenario: Empty group
- **WHEN** an ingredient line has `group: "  "` or a step has `group:` with no value
- **THEN** each is reported as an error on its line

#### Scenario: Unknown field in a step
- **WHEN** a step is the mapping `{group: Impasto, text: Impastare., nota: piano}`
- **THEN** the import reports the unknown field `nota` with its line

#### Scenario: Unquoted colon in a plain step
- **WHEN** in a recipe without step groups a step is written as `- Mescolare: poi aggiungere il sale`
- **THEN** the error for that step still says it must be a text and suggests quoting it

#### Scenario: Groups only on one side
- **WHEN** a recipe groups all its ingredient lines and none of its steps, and another recipe groups all its steps and none of its lines
- **THEN** no error is reported

#### Scenario: Existing content imports
- **WHEN** the import runs on content where no line and no step has a group
- **THEN** it succeeds

### Requirement: Index title part check
The import SHALL report as an error, on the line of the offending field, an `index_title` that is not a part of the `title` (compared after trimming both, exactly: same letters, case, accents and spaces); the message names both texts and says to copy the part from the title. An empty `index_title`, or one that is not a text, is reported as for any optional text field (see "YAML parsing and field checks").

#### Scenario: Index title not in the title
- **WHEN** a recipe has `title: Pasta aglio e olio` and `index_title: aglio olio`
- **THEN** the import reports one error on the `index_title` line naming `aglio olio` and `Pasta aglio e olio`, and the database is untouched

#### Scenario: Different case or accents
- **WHEN** a recipe has `title: Pasta aglio e olio` and `index_title: Aglio e olio`, and another has `title: Torta al caffè` and `index_title: caffe`
- **THEN** the import reports an error on the `index_title` line of each

#### Scenario: Empty index title
- **WHEN** a recipe has `index_title:` with no value, or `index_title: "  "`
- **THEN** the import reports an error on its line saying to remove the field or give it a value

#### Scenario: Existing content imports
- **WHEN** the import runs on `tests/fixtures/content/`
- **THEN** it succeeds

### Requirement: Content loaded only once
When any content table of the database has a row, the import SHALL read no content file, change nothing and succeed, printing that the content is already loaded. No option SHALL force a new load.

#### Scenario: Second import
- **WHEN** `node scripts/import-content.ts` is run twice on a valid content, with a recipe file changed, one removed and one added in between
- **THEN** both runs exit with code 0, the second prints that the content is already loaded, and the content tables are exactly as after the first

#### Scenario: Rows added later survive
- **WHEN** after the load a recipe is inserted directly in the database and `npm run data:update` is run
- **THEN** the recipe is still there and nothing else changed

#### Scenario: Files broken after the load
- **WHEN** the database is loaded and `node scripts/import-content.ts` is run with `CONTENT_PATH` pointing to invalid files or to a folder that does not exist
- **THEN** it exits with code 0, reports no error and the database is unchanged

#### Scenario: Two imports at the same time
- **WHEN** two imports of the same valid content write to the same empty database at the same time
- **THEN** the database holds the content exactly once

### Requirement: First load holds exactly the content
After the first import without errors the content tables (`ingredient_category`, `course`, `tool`, `unit`, `ingredient`, `ingredient_month`, `ingredient_origin`, `ingredient_allergen`, `ingredient_photo`, `recipe`, `recipe_tool`, `recipe_ingredient`, `recipe_step`, `recipe_photo`) SHALL hold exactly the content of the files and the photos found, and nothing else. Ordered rows get consecutive positions from 0 in the written order.

#### Scenario: First import
- **WHEN** valid files are imported into a migrated empty database
- **THEN** each file has its row and child rows, ids are the file names, `ingredient_category` and `course` positions follow the file order, and `PRAGMA foreign_key_check` is empty

#### Scenario: Photos set the column
- **WHEN** `content/photos/recipes/lasagne.webp` and `content/photos/ingredients/pomodoro.webp` exist for existing files
- **THEN** after the import `recipe.photo` of `lasagne` is `lasagne.webp`, `ingredient.photo` of `pomodoro` is `pomodoro.webp`, other rows have null, and `recipe_photo` and `ingredient_photo` hold only those two, each with the bytes of its file

#### Scenario: Repository content
- **WHEN** `tests/fixtures/content/` is imported into an empty database
- **THEN** it succeeds, with one recipe per file of its `recipes/`, one ingredient per file of its `ingredients/`, and a `photo` and a photo row for each file of its `photos/`
