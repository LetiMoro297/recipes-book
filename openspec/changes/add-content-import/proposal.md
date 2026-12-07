## Why

The database has its tables (`recipe-schema`) but no data and no way to fill it. Recipes and ingredients are written by hand as YAML files committed in git: the files are the source of truth, the database is rebuilt from them and never edited by hand. This change defines the files, checks them strictly, imports them into the database and ships the templates the human copies to write the first recipe. The reasons for this approach are recorded in ADR 0002.

## What Changes

- `content/` in git: one YAML file per recipe and per ingredient, four list files (ingredient categories, courses, tools, units) and two commented templates (recipe, ingredient) that are not imported.
- Initial content delivered by this change (a starting point the human edits freely, not a requirement of the product; design D7): the starter lists, the empty `recipes/` and `ingredients/` folders, and no recipe or ingredient. The human writes the first recipe with the template.
- Photos outside git, in `data/photos/` (git-ignored), found by convention (same name as the YAML id).
- A content import that validates every file and photo, reports **all** errors at once (file and line), and either replaces the content of the database completely or leaves it untouched.
- `npm run content:import` runs the import on command; `npm start` runs it after the migrations and starts the app anyway, with the previous data, if it fails.
- Two environment variables to move the content and photo folders (tests use fixtures).
- A shared list of the real ISO 3166-1 alpha-2 country codes (the `recipe-schema` database only checks their shape).
- `README.md` documents the layout, how to add a recipe or an ingredient, photos, the import and the new variables. ADR 0002 records the decision.
- New runtime dependency: `yaml` (see `design.md`, D1).

## Capabilities

### New Capabilities

- `content-files`: the layout and format of the content files, the id rule, the fields, the templates and the photo convention.
- `content-import`: validation of the files, all-or-nothing import into the database, the import command and its behaviour at `npm start`.

### Modified Capabilities

None. The `database` requirement "Migrations applied at start" still holds: the import runs after the migrations and its failure never stops the start (see `content-import`).

## Impact

- New: `content/` (lists, templates), `src/lib/server/content/` (reading, validation, import), `scripts/import-content.ts`, tests and fixtures, `docs/adr/0002-*.md`.
- Modified: `package.json` (script `content:import`, new `start`, dependency `yaml`), `src/lib/content-codes.ts` (country codes), `.prettierignore` (`content/` is data, not formatted by the checks), `README.md`, `e2e/server.spec.ts` (helper also captures the standard error).
- New runtime dependencies: `yaml`.
- Dependencies on other changes: `add-recipe-schema` (integrated).

## Out of scope

- Any UI, route or API; the site adding recipes through guided questions (it will write the same YAML files).
- A periodic content check as a test, photo resizing, upload, backup of photos or database.
- Ingredient groups in a recipe, translations, nutritional values.
- Shipping any real recipe or ingredient: the human writes the first recipe with the template as a real usage test.
- Plural forms of unit names ("2 cucchiai"): units only have a `name`, as in the schema.
