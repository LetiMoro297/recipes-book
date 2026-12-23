## MODIFIED Requirements

### Requirement: Recipe classification columns
The `recipe` table SHALL also have `difficulty` (integer 1 to 5, required), `course_id` (required, foreign key to `course`), `source` (text, optional: who invented the recipe), `link` (text, optional), `author` (text, required, default `Letizia`: who added it), `notes` (text, optional) and `photo` (text, optional, as for ingredients). Integer columns SHALL reject non-integer values.

#### Scenario: Non-integer values
- **WHEN** a recipe is inserted with `servings` 2.5, or `difficulty` 2.5, or `prep_minutes` `abc`
- **THEN** the insert is rejected

#### Scenario: Missing required column
- **WHEN** a recipe is inserted without `title`, `description`, `servings`, `prep_minutes`, `difficulty` or `course_id`
- **THEN** the insert is rejected

#### Scenario: Unknown course
- **WHEN** a recipe is inserted with a `course_id` that is not in `course`
- **THEN** the insert is rejected

#### Scenario: Recipes already in the database
- **WHEN** a database with a recipe whose `source` is `Nonna Maria` is migrated
- **THEN** that recipe has `author` `Letizia`, `source` `Nonna Maria` and a null `link`

#### Scenario: Recipes of the first load
- **WHEN** the content files are imported into an empty database
- **THEN** every recipe has `author` `Letizia`
