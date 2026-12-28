# content-import Specification

## Purpose
Defines the first load of the content files, the format of the data loaded locally (ADR 0008): it validates the content files and photos, reports every error with file and line, and writes the content all or nothing into an empty database, on command and at start. A database that has content is never touched.
## Requirements
### Requirement: Country codes
An `origin` code SHALL be one of the officially assigned ISO 3166-1 alpha-2 codes, in capital letters, from a fixed list in `src/lib/content-codes.ts` (the database only checks the shape).

#### Scenario: Real and unreal codes
- **WHEN** an ingredient has `origin: [IT, FR, GB]`, then another has `origin: [XX]`, `[UK]`, `[it]` or `[ITA]`
- **THEN** the first is accepted and the others are each reported as an error (for `UK` the message suggests `GB`, for `it` the capital letters)

#### Scenario: The list
- **WHEN** the country list is read
- **THEN** it has the 249 officially assigned codes, each two capital letters, without repetition

### Requirement: Import command
`node scripts/import-content.ts` SHALL apply the pending migrations, load the folders of `CONTENT_PATH` and `PHOTOS_PATH` into the D1 database of `D1_STATE_PATH`, and exit with code 0 on success (printing one line with the number of recipes and ingredients imported) or with a non-zero code on any error (printing the errors as above). It SHALL never write in those two folders.

#### Scenario: Success
- **WHEN** `node scripts/import-content.ts` is run on a new `D1_STATE_PATH` with valid fixtures of two recipes and three ingredients
- **THEN** it exits with code 0, prints a line saying 2 recipes and 3 ingredients were imported, the database has them, and the files of both folders have the same bytes and modification times

#### Scenario: Failure
- **WHEN** `node scripts/import-content.ts` is run on invalid files with an empty database
- **THEN** it exits with a non-zero code, prints every error on the standard error and the content tables are still empty

### Requirement: Import at start
`npm run dev` SHALL run the content import after the migrations and before the server accepts requests. If the import fails, for any reason, the start SHALL go on: the server starts with an empty database and the errors are printed to the terminal. A failing migration still stops the start.

#### Scenario: Valid content at start
- **WHEN** `npm run dev` is run with `CONTENT_PATH` pointing to valid fixtures and `D1_STATE_PATH` to a new folder
- **THEN** once the server answers requests, `/schedario` shows the recipes of the fixtures

#### Scenario: Invalid content at start
- **WHEN** `npm run dev` is run with `CONTENT_PATH` pointing to fixtures with errors and an empty database
- **THEN** the server answers requests, the errors are in the terminal output, and `/schedario` answers HTTP 200 with no recipe

#### Scenario: Missing content folder at start
- **WHEN** `npm run dev` is run with `CONTENT_PATH` pointing to a folder that does not exist and an empty database
- **THEN** the server answers requests, the error is in the terminal output and the content tables are empty

#### Scenario: Start on a loaded database
- **WHEN** `npm run dev` is run on a database already loaded, with `CONTENT_PATH` pointing to fixtures with errors
- **THEN** the server answers with the content of the database and no import error is printed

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

### Requirement: All errors reported together
The import SHALL check every content file and every photo before changing anything, and SHALL report **all** the errors found, not only the first. Each error names the file and, when the error belongs to a place in a file, the line (1-based) of the offending value; for a missing required field, the line of the mapping or list missing it. Errors are in English and say what is wrong and, where useful, the accepted values or the fix.

#### Scenario: Line of an item in a list
- **WHEN** the third ingredient line of a recipe, on line 15, names an ingredient with no file
- **THEN** the error points to that recipe file and line 15 and names the unknown ingredient id

### Requirement: Error output format
The errors SHALL be printed on the standard error, one per line, as `<path>:<line>: <message>` (or `<path>: <message>` without a line), ordered by path and line, followed by a line with the number of errors saying that the database was not changed. `<path>` is the file path under the content or photos folder as configured.

#### Scenario: Several errors in several files
- **WHEN** one recipe file has an unknown course on line 7 and a missing `title`, and an ingredient file has `cost: cheap` on line 4
- **THEN** one run reports all three errors, with the recipe file and line 7, the recipe file for the missing title, and the ingredient file and line 4, and the final line says 3 errors

### Requirement: Entries of the content folders
In `recipes/` and `ingredients/`, every entry that is not hidden (its name does not start with `.`) SHALL be a file with the extension `.yaml` whose name is a valid id; any other entry (a folder, a `.yml` or `.txt` file, a name with spaces, accents or uppercase letters) is an error naming the entry. A missing `recipes/` or `ingredients/` folder means no file.

#### Scenario: Wrong extension
- **WHEN** `content/recipes/torta.yml` exists
- **THEN** the import reports an error for it (the extension must be `.yaml`)

#### Scenario: Invalid id
- **WHEN** a file is named `Spaghetti all'aglio.yaml` or `crème-brûlée.yaml`
- **THEN** the import reports an error for each, saying which characters are allowed

#### Scenario: Hidden files are ignored
- **WHEN** `content/recipes/.DS_Store` and `content/recipes/.gitkeep` exist
- **THEN** no error is reported for them

### Requirement: Content folder must exist
The content folder and the four list files SHALL exist; a missing one is an error, never an empty content, so a wrong `CONTENT_PATH` cannot empty the database.

#### Scenario: Missing content
- **WHEN** `CONTENT_PATH` points to a folder that does not exist, or `content/units.yaml` is missing
- **THEN** the import reports an error for it and the database is left untouched

### Requirement: YAML parsing and field checks
The files SHALL be parsed as YAML 1.2. The import SHALL report as errors: a YAML syntax error; a file that is empty or whose top level is not a mapping (a list for list files); a repeated key; a field not in the field tables of `content-files`; a missing required field.

#### Scenario: Syntax error
- **WHEN** a file has an unclosed quote on line 9
- **THEN** the import reports a syntax error for that file with a line (the one given by the parser)

#### Scenario: Unquoted colon in a step
- **WHEN** a step is written as `- Mescolare: poi aggiungere il sale` (YAML reads it as a mapping)
- **THEN** the error for that step says it must be a text and suggests quoting it

#### Scenario: Typo in a field name
- **WHEN** a recipe file has `serving: 4` instead of `servings`
- **THEN** the import reports the unknown field `serving` with its line, and the missing `servings`

#### Scenario: Norway
- **WHEN** an ingredient has `origin: [NO, IT]`
- **THEN** `NO` is read as the text `NO` (Norway), not as a boolean, and no error is reported

### Requirement: Type and range checks
The import SHALL report as errors: a value of the wrong type (text where a number is expected, a number or mapping where a text is expected, a number not whole where a whole one is expected, a quantity not finite); a number out of range (`servings` outside 1–30, `prep_minutes` or `cook_minutes` outside 0–2880, `difficulty` outside 1–5, `quantity` 0 or negative, a month outside 1–12); a value outside an enumeration (`cost`, `diet`, an allergen code).

#### Scenario: Ranges and types
- **WHEN** recipes have `servings: 0`, `difficulty: 6`, `prep_minutes: -5`, `servings: 2.5`, `servings: "4"` or `quantity: 1/2` (text) or `quantity: 0`
- **THEN** each is reported as an error on its line

#### Scenario: Upper limits
- **WHEN** recipes have `servings: 31`, `servings: 1e20`, `prep_minutes: 2881` or `cook_minutes: 2881`
- **THEN** each is reported as an error on its line

#### Scenario: At the limits
- **WHEN** a recipe has `servings: 30`, `prep_minutes: 2880` and `cook_minutes: 2880`
- **THEN** it is imported with these values

### Requirement: Empty and repeated values
The import SHALL report as errors: an empty text after trimming, or an empty list, in a field that is written; a repeated month, country, allergen or tool in a list.

#### Scenario: Empty optional field
- **WHEN** an ingredient has `description:` with no value, or `months: []`
- **THEN** each is reported as an error saying to remove the field or give it a value

#### Scenario: Repetitions in a list
- **WHEN** an ingredient has `months: [5, 5]`, `origin: [IT, IT]` or `allergens: [milk, milk]`, or a recipe lists the same tool twice
- **THEN** each is reported as an error on the line of the second occurrence

#### Scenario: Same ingredient twice is allowed
- **WHEN** a recipe has two lines with the same `ingredient`
- **THEN** no error is reported

### Requirement: Recipe structure checks
The import SHALL report as errors: a `unit` without `quantity`; a recipe without ingredient lines or without steps; an entry of an ingredient line that is not a mapping.

#### Scenario: Required lists
- **WHEN** a recipe has `ingredients: []`, or no `steps` field, or `steps: ["  "]`
- **THEN** each is reported as an error

#### Scenario: Unit without quantity
- **WHEN** an ingredient line has `unit: g` and no `quantity`
- **THEN** it is reported as an error

### Requirement: Reference checks
The import SHALL report as errors: an ingredient `category`, a recipe `course`, a `tools` entry, an ingredient line `unit` or an ingredient line `ingredient` that is not an id of its list or of an ingredient file. A list entry or an ingredient that nothing uses is not an error.

#### Scenario: Unknown reference
- **WHEN** an ingredient has `category: verdure` (the id is `verdura`), a recipe has `course: primi`, `tools: [forn]`, `unit: grammi` or `ingredient: pomodoro` with no `pomodoro.yaml`
- **THEN** each is reported as an error on its line, naming the unknown id and where the valid ids are

### Requirement: Uniqueness checks
The import SHALL report as errors a repeated `id` in a list file, and two ingredients, or two entries of the same list file, with the same name ignoring case (the error is reported on the second and names the first). Ingredients are compared whenever their name is valid, even if their file has other errors. The title of a recipe is not required to be unique.

#### Scenario: Duplicates
- **WHEN** two ingredient files have the names `Uova` and `uova`, or `units.yaml` has two entries with the id `g`, or two units named `Grammo` and `grammo`
- **THEN** each duplicate is reported as an error on the second one, naming the first

#### Scenario: Duplicate name, the second file has another error
- **WHEN** `aaa.yaml` has `name: Uova` and `bbb.yaml` has `name: uova` and an invalid `cost`
- **THEN** the import reports the `cost` error and the duplicate name error, both on `bbb.yaml`, the latter naming `aaa.yaml`

#### Scenario: Duplicate name, the first file has another error
- **WHEN** `aaa.yaml` has `name: Uova` and an invalid `cost`, and `bbb.yaml` has `name: uova` and no other error
- **THEN** the import reports the `cost` error on `aaa.yaml` and the duplicate name error on `bbb.yaml`, naming `aaa.yaml`

#### Scenario: Invalid name is not compared
- **WHEN** two ingredient files have an empty `name:`
- **THEN** each reports its own name error and no duplicate error is reported

#### Scenario: Same recipe title
- **WHEN** two recipe files have the same `title`
- **THEN** no error is reported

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

### Requirement: Index key letter check
The import SHALL report as an error, on the line of the offending field, an index key (see "Recipe index key and title" in `content-files`) whose first character, with its accent removed, is not a letter `A`–`Z` in either case (a digit, a punctuation mark, a quote, a symbol, a letter with no base letter in `A`–`Z` such as `Œ`). The error is on the `index_title` line when that field is written, otherwise on the `title` line.

#### Scenario: Title starting with a digit
- **WHEN** a recipe has `title: 4 formaggi` and no `index_title`
- **THEN** the import reports an error on the `title` line saying the index key must start with a letter and to write numbers in words

#### Scenario: Index title starting with a digit
- **WHEN** a recipe has `title: Pizza 4 formaggi` and `index_title: 4 formaggi`
- **THEN** the import reports an error on the `index_title` line (and none on the `title` line, though the title would be valid)

#### Scenario: Title fixed by an index title
- **WHEN** a recipe has `title: "«Carbonara» della nonna"` and `index_title: Carbonara`
- **THEN** no error is reported and the index letter is `C`

#### Scenario: Other first characters
- **WHEN** recipes have, with no `index_title`, the titles `"«Carbonara» della nonna"`, `(Quasi) carbonara`, `"'Nduja e patate"`, `Œufs en meurette`
- **THEN** the import reports an error on the `title` line of each

### Requirement: Index key letter message
The message of the index key letter error SHALL say the key must start with a letter and that numbers are written in words (`Quattro formaggi`, not `4 formaggi`).

#### Scenario: Numbers in words
- **WHEN** a recipe has `title: Quattro formaggi` and no `index_title`
- **THEN** no error is reported and the index letter is `Q`

### Requirement: One error per wrong index title
The letter of the index key SHALL be checked only when the index key is valid text and, when `index_title` is written, it is a part of the title, so one wrong `index_title` gives one error.

#### Scenario: Wrong index title gives one error
- **WHEN** a recipe has `title: Pasta` and `index_title: 4 stagioni`
- **THEN** the import reports exactly one error, on the `index_title` line, saying it is not a part of the title

### Requirement: Photo id checks
The import SHALL list the files of `<photos>/recipes/` and `<photos>/ingredients/` (hidden files ignored; a missing folder means no photo) and report as an error a photo whose name without extension is not the id of an existing recipe (respectively ingredient) file.

#### Scenario: Orphan photo
- **WHEN** `content/photos/recipes/carbonara.webp` exists and there is no `content/recipes/carbonara.yaml`
- **THEN** the import reports an error for the photo (no recipe with that id)

#### Scenario: Photo of the other kind
- **WHEN** `content/photos/ingredients/lasagne.webp` exists and only the recipe `lasagne` exists
- **THEN** the import reports an error for the photo

#### Scenario: Two photos for one id
- **WHEN** `content/photos/recipes/lasagne.webp` and `content/photos/recipes/lasagne.png` exist
- **THEN** the import reports one error, for `lasagne.png`, because of its extension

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

### Requirement: All or nothing import
When any error is found, the import SHALL NOT change the database. When none is found, it SHALL write the whole content in one transaction. If writing fails, nothing is written and the failure is reported as an error. The migration history is never touched.

#### Scenario: Errors leave the database untouched
- **WHEN** fifty files, one of them invalid, are imported into an empty database
- **THEN** the import fails and every content table is empty

#### Scenario: Idempotent
- **WHEN** the import runs twice on the same valid files
- **THEN** both succeed and the content tables are identical after each

#### Scenario: Write failure
- **WHEN** a write fails during the import into an empty database (a test trigger on `recipe_step` rejects inserts)
- **THEN** the import reports the failure, every content table is empty, and a new import without the trigger succeeds

### Requirement: Data update command
`npm run data:update` SHALL apply the pending migrations and then run the content import, and SHALL exit with code 0 even if the import fails (the errors are printed on the standard error, with a line saying the site goes on without the content); a failing migration SHALL make it exit non-zero.

#### Scenario: Valid content
- **WHEN** `npm run data:update` is run on a new `D1_STATE_PATH` with valid fixtures
- **THEN** it exits with code 0 and the database holds the content of the fixtures

#### Scenario: Invalid content
- **WHEN** `npm run data:update` is run on an empty database with `CONTENT_PATH` pointing to fixtures with errors
- **THEN** it exits with code 0, the errors are printed, and the content tables are empty

#### Scenario: Failing migration
- **WHEN** applying a migration fails
- **THEN** `npm run data:update` exits non-zero and does not run the import

### Requirement: Data update before serving
`npm run dev` SHALL run `npm run data:update` before starting the Vite dev server, so the database has its schema and content when the first request arrives. If it fails, the server is not started.

#### Scenario: Dev server on an out-of-date database
- **WHEN** `npm run dev` is run (on a free port) with `D1_STATE_PATH` pointing to a folder that does not exist, and valid fixtures in `CONTENT_PATH`
- **THEN** once the dev server answers, `GET /schedario` answers HTTP 200 and shows the recipes of the fixtures

#### Scenario: Invalid content at dev start
- **WHEN** `npm run dev` is run on an empty database with `CONTENT_PATH` pointing to fixtures with errors
- **THEN** the errors are printed, and the dev server starts and answers requests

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

### Requirement: Plurals of the units
The import SHALL accept in the entries of `units.yaml` an optional field `plural`, a non-empty text (trimmed like every text). It SHALL report as errors a `plural` that is empty after trimming or is not a text, and a `plural` in any other list file (an unknown field there). After a successful import the `plural` column of `unit` holds the text of the field, or null when the entry has none.

#### Scenario: Plural stored
- **WHEN** `units.yaml` has `{id: spicchio, name: spicchio, plural: spicchi}` and `{id: g, name: g}` and the import runs
- **THEN** it succeeds and `unit` holds the plural `spicchi` for `spicchio` and null for `g`

#### Scenario: Invalid plural
- **WHEN** a unit has `plural: ""`, `plural: "  "` or `plural: 3`
- **THEN** each is reported as an error on its line and the database is left untouched

#### Scenario: Plural in another list
- **WHEN** `tools.yaml` has an entry `{id: forno, name: Forno, plural: forni}`
- **THEN** the import reports the unknown field `plural` on its line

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

