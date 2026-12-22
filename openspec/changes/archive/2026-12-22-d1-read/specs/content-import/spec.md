# Spec Delta

## ADDED Requirements

### Requirement: Content loaded only once
When any content table of the database has a row, the import SHALL read no content file, change nothing and succeed, printing that the content is already loaded. No option SHALL force a new load.

#### Scenario: Second import
- **WHEN** `npm run content:import` is run twice on a valid content, with a recipe file changed, one removed and one added in between
- **THEN** both runs exit with code 0, the second prints that the content is already loaded, and the content tables are exactly as after the first

#### Scenario: Rows added later survive
- **WHEN** after the load a recipe is inserted directly in the database and `npm run data:update` is run
- **THEN** the recipe is still there and nothing else changed

#### Scenario: Files broken after the load
- **WHEN** the database is loaded and `npm run content:import` is run with `CONTENT_PATH` pointing to invalid files or to a folder that does not exist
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
After the first import without errors the content tables (`ingredient_category`, `course`, `tool`, `unit`, `ingredient`, `ingredient_month`, `ingredient_origin`, `ingredient_allergen`, `recipe`, `recipe_tool`, `recipe_ingredient`, `recipe_step`) SHALL hold exactly the content of the files and the photos found, and nothing else. Ordered rows get consecutive positions from 0 in the written order.

#### Scenario: First import
- **WHEN** valid files are imported into a migrated empty database
- **THEN** each file has its row and child rows, ids are the file names, `ingredient_category` and `course` positions follow the file order, and `PRAGMA foreign_key_check` is empty

#### Scenario: Photos set the column
- **WHEN** `content/photos/recipes/lasagne.webp` and `content/photos/ingredients/pomodoro.webp` exist for existing files
- **THEN** after the import `recipe.photo` of `lasagne` is `lasagne.webp` and `ingredient.photo` of `pomodoro` is `pomodoro.webp`; other rows have null

#### Scenario: Repository content
- **WHEN** the repository's `content/` is imported into an empty database
- **THEN** it succeeds, with one recipe per file of `content/recipes/`, one ingredient per file of `content/ingredients/` and a `photo` for each file of `content/photos/`

## MODIFIED Requirements

### Requirement: Import command
`npm run content:import` SHALL apply the pending migrations, load the folders of `CONTENT_PATH` and `PHOTOS_PATH` into the D1 database of `D1_STATE_PATH`, and exit with code 0 on success (printing one line with the number of recipes and ingredients imported) or with a non-zero code on any error (printing the errors as above). It SHALL never write in those two folders.

#### Scenario: Success
- **WHEN** `npm run content:import` is run on a new `D1_STATE_PATH` with valid fixtures of two recipes and three ingredients
- **THEN** it exits with code 0, prints a line saying 2 recipes and 3 ingredients were imported, the database has them, and the files of both folders have the same bytes and modification times

#### Scenario: Failure
- **WHEN** `npm run content:import` is run on invalid files with an empty database
- **THEN** it exits with a non-zero code, prints every error on the standard error and the content tables are still empty

### Requirement: Import at start
`npm start` SHALL run the content import after the migrations and before the server accepts requests. If the import fails, for any reason, the start SHALL go on: the server starts with an empty database and the errors are printed to the terminal. A failing migration still stops the start.

#### Scenario: Valid content at start
- **WHEN** `npm start` is run with `CONTENT_PATH` pointing to valid fixtures and `D1_STATE_PATH` to a new folder
- **THEN** once the server answers requests, `/schedario` shows the recipes of the fixtures

#### Scenario: Invalid content at start
- **WHEN** `npm start` is run with `CONTENT_PATH` pointing to fixtures with errors and an empty database
- **THEN** the server answers requests, the errors are in the terminal output, and `/schedario` answers HTTP 200 with no recipe

#### Scenario: Missing content folder at start
- **WHEN** `npm start` is run with `CONTENT_PATH` pointing to a folder that does not exist and an empty database
- **THEN** the server answers requests, the error is in the terminal output and the content tables are empty

#### Scenario: Start on a loaded database
- **WHEN** `npm start` is run on a database already loaded, with `CONTENT_PATH` pointing to fixtures with errors
- **THEN** the server answers with the content of the database and no import error is printed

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
The import SHALL also report as errors: a file in a photo folder whose extension is not exactly `.webp`; a folder inside a photo folder; any entry directly in `<photos>/` other than the two folders. It SHALL NOT open the photos.

#### Scenario: Wrong extension
- **WHEN** `content/photos/recipes/lasagne.jpg` or `lasagne.heic` exists
- **THEN** the import reports an error for it saying the extension must be `.webp`

#### Scenario: The `.jpeg` extension
- **WHEN** `content/photos/recipes/lasagne.jpeg` exists with the recipe `lasagne`
- **THEN** the import reports the same error for it

#### Scenario: Uppercase extension
- **WHEN** `content/photos/recipes/lasagne.WEBP` exists with the recipe `lasagne`
- **THEN** the import reports the same error for it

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
`npm start`, `npm run dev` and `npm run site` SHALL run `npm run data:update` before starting the server (for `npm run dev`, the Vite dev server), so the database has its schema and content when the first request arrives. If it fails, they do not start the server.

#### Scenario: Dev server on an out-of-date database
- **WHEN** `npm run dev` is run (on a free port) with `D1_STATE_PATH` pointing to a folder that does not exist, and valid fixtures in `CONTENT_PATH`
- **THEN** once the dev server answers, `GET /schedario` answers HTTP 200 and shows the recipes of the fixtures

#### Scenario: Invalid content at dev start
- **WHEN** `npm run dev` is run on an empty database with `CONTENT_PATH` pointing to fixtures with errors
- **THEN** the errors are printed, and the dev server starts and answers requests

## REMOVED Requirements

### Requirement: Photo shrinking
**Reason**: Every photo is already in its final form and none is added until `cloud-add`, which shrinks photos in the browser.
**Migration**: None.

### Requirement: Photo already shrunk
**Reason**: The import no longer changes photos.
**Migration**: None.

### Requirement: Photo size limit
**Reason**: The import no longer opens photos.
**Migration**: The limit is part of "Final photos in git" (capability `content-files`).

### Requirement: Unreadable photo
**Reason**: The import no longer opens photos.
**Migration**: None.

### Requirement: Photo files change only without errors
**Reason**: The import never changes a photo file.
**Migration**: None.

### Requirement: Photo inbox import
**Reason**: The photo inbox is removed (capability `content-files`).
**Migration**: None.

### Requirement: Photo inbox skipped when up to date
**Reason**: The photo inbox is removed.
**Migration**: None.

### Requirement: Photo inbox checks
**Reason**: The photo inbox is removed.
**Migration**: None.

### Requirement: Unit plurals
**Reason**: The content is loaded once: a changed plural is not loaded again.
**Migration**: See "Plurals of the units".

### Requirement: Database holds exactly the content
**Reason**: The content is loaded once: files edited or removed later change nothing.
**Migration**: See "First load holds exactly the content".
