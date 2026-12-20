## REMOVED Requirements

### Requirement: All errors reported at once
**Reason**: longer than 500 characters; replaced by the shorter requirements added below.
**Migration**: none, the behaviour is unchanged (see design.md).

### Requirement: Files of the content folders
**Reason**: longer than 500 characters; replaced by the shorter requirements added below.
**Migration**: none, the behaviour is unchanged (see design.md).

### Requirement: YAML and field checks
**Reason**: longer than 500 characters; replaced by the shorter requirements added below.
**Migration**: none, the behaviour is unchanged (see design.md).

### Requirement: References and uniqueness
**Reason**: longer than 500 characters; replaced by the shorter requirements added below.
**Migration**: none, the behaviour is unchanged (see design.md).

### Requirement: Index title checks
**Reason**: longer than 500 characters; replaced by the shorter requirements added below.
**Migration**: none, the behaviour is unchanged (see design.md).

### Requirement: Photo checks
**Reason**: longer than 500 characters; replaced by the shorter requirements added below.
**Migration**: none, the behaviour is unchanged (see design.md).

### Requirement: All or nothing
**Reason**: longer than 500 characters; replaced by the shorter requirements added below.
**Migration**: none, the behaviour is unchanged (see design.md).

### Requirement: Data update before start and dev
**Reason**: longer than 500 characters; replaced by the shorter requirements added below.
**Migration**: none, the behaviour is unchanged (see design.md).

## ADDED Requirements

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
The import SHALL report as errors: a value of the wrong type (text where a number is expected, a number or a mapping where a text is expected, a number that is not whole where a whole number is expected, a quantity that is not a finite number); a number out of range (`servings` 0, `difficulty` 6, `quantity` 0 or negative, `prep_minutes` negative, a month outside 1–12); a value outside an enumeration (`cost`, `diet`, an allergen code).

#### Scenario: Ranges and types
- **WHEN** recipes have `servings: 0`, `difficulty: 6`, `prep_minutes: -5`, `servings: 2.5`, `servings: "4"` or `quantity: 1/2` (text) or `quantity: 0`
- **THEN** each is reported as an error on its line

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
The import SHALL report as errors a repeated `id` in a list file, and two ingredients, or two entries of the same list file, with the same name ignoring case (the error is reported on the second and names the first). The title of a recipe is not required to be unique.

#### Scenario: Duplicates
- **WHEN** two ingredient files have the names `Uova` and `uova`, or `units.yaml` has two entries with the id `g`, or two units named `Grammo` and `grammo`
- **THEN** each duplicate is reported as an error on the second one, naming the first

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
- **WHEN** `npm run content:import` runs on the repository's `content/`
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
The import SHALL list the files of `<photos>/recipes/` and `<photos>/ingredients/` (hidden files ignored; a missing folder means no photo) and report as errors: a photo whose name without extension is not the id of an existing recipe (respectively ingredient) file; two photos of the same id, whatever their extensions (for example `lasagne.jpg` and `lasagne.png`, or `aglio.jpg` and `aglio.jpeg`; the error names both).

#### Scenario: Orphan photo
- **WHEN** `content/photos/recipes/carbonara.jpg` exists and there is no `content/recipes/carbonara.yaml`
- **THEN** the import reports an error for the photo (no recipe with that id)

#### Scenario: Photo of the other kind
- **WHEN** `content/photos/ingredients/lasagne.jpg` exists and only the recipe `lasagne` exists
- **THEN** the import reports an error for the photo

#### Scenario: Two photos for one id
- **WHEN** `content/photos/recipes/lasagne.jpg` and `content/photos/recipes/lasagne.png` exist, or `content/photos/ingredients/aglio.jpg` and `aglio.jpeg`
- **THEN** the import reports one error per id naming both files

### Requirement: Photo file checks
The import SHALL also report as errors: a file in a photo folder whose extension is not `.jpg`, `.jpeg`, `.png` or `.webp` (for example `.heic` or `.gif`; the error lists the accepted ones); a folder inside a photo folder; any entry directly in `<photos>/` other than the two folders.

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

### Requirement: All or nothing import
When any error is found, the import SHALL NOT change the database. When none is found, it SHALL replace the content of the database, in one transaction. If writing fails, the transaction is rolled back and the failure is reported as an error. The migration history is never touched. Importing twice the same files gives the same database.

#### Scenario: Errors leave the database untouched
- **WHEN** a database filled by a successful import is imported again from files where one of fifty is invalid
- **THEN** the import fails and every content table has exactly the rows it had before

#### Scenario: Idempotent
- **WHEN** the import runs twice on the same valid files
- **THEN** both succeed and the content tables are identical after each

#### Scenario: Write failure
- **WHEN** a previous import filled the database and, during the next import, a write fails (a test trigger on `recipe_step` rejects inserts)
- **THEN** the import reports the failure and the content tables hold exactly their previous rows

### Requirement: Database holds exactly the content
After an import without errors the content tables (`ingredient_category`, `course`, `tool`, `unit`, `ingredient`, `ingredient_month`, `ingredient_origin`, `ingredient_allergen`, `recipe`, `recipe_tool`, `recipe_ingredient`, `recipe_step`) SHALL hold exactly the content of the files and the photos found, and nothing else: rows of removed files, removed list entries and removed photos disappear. Ordered rows get consecutive positions from 0 in the written order.

#### Scenario: First import
- **WHEN** valid files are imported into a migrated empty database
- **THEN** each file has its row and child rows, ids are the file names, `ingredient_category` and `course` positions follow the file order, and `PRAGMA foreign_key_check` is empty

#### Scenario: Removed content disappears
- **WHEN** after a successful import a recipe file, an ingredient file used by no remaining recipe, a unit entry no recipe uses and a photo are removed, and the import runs again
- **THEN** the recipe, its tools, lines and steps, the ingredient and its months, origins and allergens, the unit are gone, the recipe or ingredient that had the removed photo has `photo` null, and everything else is unchanged

#### Scenario: Edited content
- **WHEN** after a successful import a recipe file is changed (a different title, one step fewer, a renamed unit) and the import runs again
- **THEN** the database holds the new values and no leftover of the old ones

#### Scenario: Photos set the column
- **WHEN** `content/photos/recipes/lasagne.png` and `content/photos/ingredients/pomodoro.webp` exist for existing files
- **THEN** after the import `recipe.photo` of `lasagne` is `lasagne.webp` and `ingredient.photo` of `pomodoro` is `pomodoro.webp`; other rows have null

### Requirement: Data update command
`npm run data:update` SHALL apply the pending migrations and then run the content import, and SHALL exit with code 0 even if the import fails (the errors are printed on the standard error, with a line saying the previous data is kept); a failing migration SHALL make it exit non-zero.

#### Scenario: Valid content
- **WHEN** `npm run data:update` is run on a new `DATABASE_PATH` with valid fixtures
- **THEN** it exits with code 0 and the database holds the content of the fixtures

#### Scenario: Invalid content
- **WHEN** a database holds the content of valid fixtures and `npm run data:update` is run with `CONTENT_PATH` pointing to fixtures with errors
- **THEN** it exits with code 0, the errors are printed, and the database still holds the previous content

#### Scenario: Failing migration
- **WHEN** applying a migration fails
- **THEN** `npm run data:update` exits non-zero and does not run the import

### Requirement: Data update before serving
`npm start`, `npm run dev` and `npm run site` SHALL run `npm run data:update` before starting the server (for `npm run dev`, the Vite dev server), so the database schema and content are up to date when the first request arrives. If it fails, they do not start the server.

#### Scenario: Dev server on an out-of-date database
- **WHEN** `npm run dev` is run (on a free port) with `DATABASE_PATH` pointing to a database file in which no migration has been applied, and valid fixtures in `CONTENT_PATH`
- **THEN** once the dev server answers, `GET /schedario` answers HTTP 200 and the database holds the content of the fixtures

#### Scenario: Invalid content at dev start
- **WHEN** `npm run dev` is run with `CONTENT_PATH` pointing to fixtures with errors
- **THEN** the errors are printed, and the dev server starts and answers requests
