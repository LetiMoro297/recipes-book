## ADDED Requirements

### Requirement: Synthetic data
`tests/fixtures/content/` SHALL be a content folder, committed in git, of invented data in Italian: the four lists, ingredients, recipes and their photos in `photos/`. None of it SHALL be taken from the real recipes, ingredients, lists or photos.

#### Scenario: Loads whole
- **WHEN** a unit test imports `tests/fixtures/content/` with its photos into an empty database
- **THEN** it succeeds, with one recipe per file of `recipes/`, one ingredient per file of `ingredients/`, and a photo row with the same bytes for each file of `photos/`

#### Scenario: Invalid data fails the checks
- **WHEN** a file of `tests/fixtures/content/` breaks a content rule and `npm run test:unit` is run
- **THEN** a test fails, showing the import errors

#### Scenario: Recipes cover the features
- **WHEN** the recipes are read
- **THEN** there are at least four, under at least three index letters; at least one has ingredient groups and step groups, one `index_title`, one `link`, one eight ingredient lines or more; some have a photo and some have none

#### Scenario: Ingredients cover the features
- **WHEN** the ingredients are read
- **THEN** all three diets and all three costs occur; at least one ingredient has `description`, `months`, `origin` and `allergens`, one has none of them; some have a photo and some have none

#### Scenario: Lists
- **WHEN** the list files are read
- **THEN** they have the ids the templates use (`verdura`, `primo`, `g`) and at least one unit with a `plural`

## MODIFIED Requirements

### Requirement: Templates
`content/templates/recipe.yaml` and `content/templates/ingredient.yaml` SHALL be commented templates, not imported, to copy to `recipes/<id>.yaml` or `ingredients/<id>.yaml` of a content folder and fill. Together they SHALL mention every field of a recipe or ingredient file (active or commented) and explain it in a comment (required or optional, accepted values, an example), plus the id rule, the groups and where the photo goes (with its accepted extensions).

#### Scenario: Every field is explained
- **WHEN** the text of the templates is read
- **THEN** each field name of "Ingredient file required fields", "Ingredient optional fields", "Ingredient origin and allergens", "Recipe file", "Recipe optional fields", "Recipe ingredient lines" and "Recipe steps" (including `group` and `text`) appears in it, in a template or comment

#### Scenario: Templates are not content
- **WHEN** the import runs on a content folder that also has `templates/recipe.yaml` and `templates/ingredient.yaml`
- **THEN** nothing is imported from `templates/`

#### Scenario: Templates import
- **WHEN** the templates are copied as `recipes/ricetta-esempio.yaml` and `ingredients/ingrediente-esempio.yaml` into a content folder whose lists have the entries `verdura`, `primo` and `g`, and the import runs
- **THEN** it succeeds with one recipe and one ingredient

### Requirement: Content folder layout
A content folder SHALL have the layout below, written in Italian with English YAML keys. The repository SHALL hold no real content: `content/` holds only `templates/`.
| Path in the content folder | Content |
|---|---|
| `recipes/<id>.yaml` | one recipe per file |
| `ingredients/<id>.yaml` | one ingredient per file |
| `ingredient-categories.yaml`, `courses.yaml`, `tools.yaml`, `units.yaml` | the four extensible lists |

#### Scenario: Layout in the repository
- **WHEN** the files tracked by git are listed
- **THEN** the only files under `content/` are `templates/recipe.yaml` and `templates/ingredient.yaml`, and `tests/fixtures/content/` has the four list files and the folders `recipes/`, `ingredients/` and `photos/`

### Requirement: Content folders and files
The import SHALL read as content only the four list files and the files of `recipes/` and `ingredients/` of the content folder, not anything else in it (such as `photos/` under the default paths). All content files use the extension `.yaml`. The commented templates `content/templates/recipe.yaml` and `content/templates/ingredient.yaml` are never imported.

#### Scenario: Content is not checked as code
- **WHEN** `npm run format:check` is run with a file in `tests/fixtures/content/recipes/` that is not formatted as Prettier would
- **THEN** the check does not report it (`.prettierignore` lists `/content/` and `/tests/fixtures/content/`)

#### Scenario: Code folders named content are checked
- **WHEN** `npm run format:check` is run with a file in `src/lib/server/content/` that is not formatted as Prettier would
- **THEN** the check reports it

### Requirement: Unit plurals in the list file
The entries of `units.yaml` MAY also have a `plural` (non-empty text): the Italian plural of the unit's `name`, used by the recipe page for quantities above 1 (`cucchiaio` → `cucchiai`); without it the `name` is used for every quantity. The other three list files SHALL have no `plural`.

#### Scenario: Unit with a plural
- **WHEN** `units.yaml` has the entries `{id: spicchio, name: spicchio, plural: spicchi}` and `{id: g, name: g}`
- **THEN** after the import the unit `spicchio` has the plural `spicchi` and `g` has none

#### Scenario: Starter plurals
- **WHEN** `tests/fixtures/content/units.yaml` is read
- **THEN** at least one unit has a `plural` and `g` has none

### Requirement: Content paths
The content folder SHALL come from the environment variable `CONTENT_PATH` (default `tests/fixtures/content`) and the photos folder from `PHOTOS_PATH` (default `tests/fixtures/content/photos`), both relative to the project root when not absolute, as `D1_STATE_PATH` is.

#### Scenario: Custom paths
- **WHEN** the import runs with `CONTENT_PATH` and `PHOTOS_PATH` pointing to other folders
- **THEN** it reads only those folders, and writes in neither

#### Scenario: Default photos folder
- **WHEN** `CONTENT_PATH` and `PHOTOS_PATH` are unset
- **THEN** the content folder is `tests/fixtures/content` and the photos folder is `tests/fixtures/content/photos`

### Requirement: Final photos in git
The photos of the synthetic data SHALL be in git, in `tests/fixtures/content/photos/`, in the subfolders `recipes/` and `ingredients/`, already in their final form: WebP, at most 1200 px on the longest side and 400 000 bytes. The photo of a recipe or ingredient is the file `<id>.webp` of the photos folder. A photo is optional, and the YAML files have no `photo` field.

#### Scenario: Recipe with a photo
- **WHEN** `recipes/lasagne.yaml` of the content folder and `recipes/lasagne.webp` of the photos folder exist
- **THEN** after the import the recipe has `photo` `lasagne.webp`

#### Scenario: Photos are in git
- **WHEN** a photo is added to `tests/fixtures/content/photos/recipes/`
- **THEN** `git status` lists it as a new file (it is not ignored)

#### Scenario: Existing photos in final form
- **WHEN** the photos of `tests/fixtures/content/photos/` are read
- **THEN** each is a WebP named `<id>.webp` of at most 1200 px on the longest side and at most 400 000 bytes, and the import changes none of them
