## MODIFIED Requirements

### Requirement: Recipes
The database SHALL have a `recipe` table with `id` (text, primary key), `title` (text, required), `index_title` (text, optional: the part of the title the recipe is filed under, see `content-files`; the database does not check it), `description` (text, required), `servings` (integer > 0, required), `prep_minutes` (integer >= 0, required), `cook_minutes` (integer >= 0, optional: null means no cooking), `difficulty` (integer 1 to 5, required), `course_id` (required, foreign key to `course`), `source` (text, optional), `notes` (text, optional) and `photo` (text, optional, as for ingredients). Integer columns SHALL reject non-integer values.

#### Scenario: Minimal recipe
- **WHEN** a recipe is inserted with only `id`, `title`, `description`, `servings`, `prep_minutes`, `difficulty` and `course_id`
- **THEN** the insert succeeds and `index_title`, `cook_minutes`, `source`, `notes` and `photo` are null

#### Scenario: Index title column
- **WHEN** the migrations are applied to a new database and a recipe is inserted with `index_title` `aglio e olio`
- **THEN** `recipe` has the column `index_title`, the insert succeeds and reading the row returns `aglio e olio`

#### Scenario: Boundary values
- **WHEN** recipes are inserted with `servings` 1, `prep_minutes` 0, `cook_minutes` 0 and `difficulty` 1, and with `difficulty` 5
- **THEN** the inserts succeed

#### Scenario: Out-of-range values
- **WHEN** a recipe is inserted with `servings` 0, or `prep_minutes` -1, or `cook_minutes` -1, or `difficulty` 0, or `difficulty` 6
- **THEN** the insert is rejected

#### Scenario: Non-integer values
- **WHEN** a recipe is inserted with `servings` 2.5, or `difficulty` 2.5, or `prep_minutes` `abc`
- **THEN** the insert is rejected

#### Scenario: Missing required column
- **WHEN** a recipe is inserted without `title`, `description`, `servings`, `prep_minutes`, `difficulty` or `course_id`
- **THEN** the insert is rejected

#### Scenario: Unknown course
- **WHEN** a recipe is inserted with a `course_id` that is not in `course`
- **THEN** the insert is rejected
