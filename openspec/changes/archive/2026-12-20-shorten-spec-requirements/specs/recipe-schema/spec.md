## REMOVED Requirements

### Requirement: Extensible lists
**Reason**: longer than 500 characters; replaced by the shorter requirements added below.
**Migration**: none, the behaviour is unchanged (see design.md).

### Requirement: Ingredient seasonality, origin and allergens
**Reason**: longer than 500 characters; replaced by the shorter requirements added below.
**Migration**: none, the behaviour is unchanged (see design.md).

### Requirement: Recipes
**Reason**: longer than 500 characters; replaced by the shorter requirements added below.
**Migration**: none, the behaviour is unchanged (see design.md).

### Requirement: Recipe tools, ingredient lines and steps
**Reason**: longer than 500 characters; replaced by the shorter requirements added below.
**Migration**: none, the behaviour is unchanged (see design.md).

## ADDED Requirements

### Requirement: Extensible list tables
The database SHALL have these list tables, each with `id` (text, primary key) and `name` (text, required):
| Table | Other columns | Content |
|---|---|---|
| `ingredient_category` | `position` (integer, required: display order) | categories of ingredients |
| `course` | `position` (integer, required: display order) | courses (antipasto, primo, ...) |
| `tool` | none | tools (oven, pan, ...) |

#### Scenario: Insert a list entry
- **WHEN** a row with `id`, `name` and, for `ingredient_category` and `course`, `position` is inserted in each list table
- **THEN** the insert succeeds

#### Scenario: Missing required column
- **WHEN** a row without `name` is inserted in a list table, or without `position` in `ingredient_category` or `course`
- **THEN** the insert is rejected

#### Scenario: Duplicate id
- **WHEN** a list entry is inserted with the `id` of an existing entry of the same table
- **THEN** the insert is rejected

### Requirement: Unit table
The database SHALL have a list table `unit` with `id` (text, primary key), `name` (text, required) and `plural` (text, optional: the Italian plural of the name), for units (g, ml, spoon, clove, pinch, ...).

#### Scenario: Unit plural
- **WHEN** a `unit` is inserted with a `plural`, and another without
- **THEN** both inserts succeed and the second has `plural` null; after the migrations are applied to a new database `unit` has the column `plural`

### Requirement: List ids
Every `id` of every table in this capability SHALL be a text slug. The database SHALL NOT validate its format (the import does).

#### Scenario: Id format not validated
- **WHEN** a list entry is inserted with the id `Not A Slug!`
- **THEN** the database accepts it (the import validates the format of ids)

### Requirement: Ingredient months
The database SHALL store, per ingredient, zero or more rows in the tables `ingredient_month`, `ingredient_origin` and `ingredient_allergen`, the last two defined in the two requirements that follow. `ingredient_month` has the columns `ingredient_id` and `month`: `month` is an integer 1 to 12; an ingredient has each month at most once. An ingredient with no `ingredient_month` row is available all year.

#### Scenario: Valid months
- **WHEN** months 1 and 12 are inserted for an ingredient
- **THEN** both inserts succeed

#### Scenario: Invalid month
- **WHEN** month 0, 13 or 1.5 is inserted for an ingredient
- **THEN** the insert is rejected

#### Scenario: Duplicate month
- **WHEN** month 5 is inserted twice for the same ingredient
- **THEN** the second insert is rejected

#### Scenario: No months
- **WHEN** an ingredient is inserted and no `ingredient_month` row is added
- **THEN** the insert succeeds (no months means all year)

#### Scenario: Child of an unknown ingredient
- **WHEN** a month, an origin or an allergen is inserted for an `ingredient_id` that does not exist
- **THEN** the insert is rejected

### Requirement: Ingredient origin
`ingredient_origin` SHALL have the columns `ingredient_id`, `position` and `country`: `country` is two uppercase letters (ISO 3166-1 alpha-2 shape); `position` is an integer >= 0 giving the order as written, unique per ingredient; an ingredient has each country at most once.

#### Scenario: Origin order
- **WHEN** the countries `IT` at position 0 and `FR` at position 1 are inserted for an ingredient
- **THEN** reading them ordered by `position` returns `IT` then `FR`

#### Scenario: Invalid origin
- **WHEN** an origin is inserted with country `it`, `ITA` or `I`, or with a negative `position`
- **THEN** the insert is rejected

#### Scenario: Duplicate origin
- **WHEN** the same country is inserted twice for the same ingredient, or two countries with the same `position`
- **THEN** the second insert is rejected

### Requirement: Ingredient allergens
`ingredient_allergen` SHALL have the columns `ingredient_id` and `allergen`: `allergen` is one of the 14 EU allergens; an ingredient has each allergen at most once. The allergen codes are English and fixed in code: `gluten`, `crustaceans`, `eggs`, `fish`, `peanuts`, `soy`, `milk`, `nuts`, `celery`, `mustard`, `sesame`, `sulphites`, `lupin`, `molluscs`.

#### Scenario: Valid allergens
- **WHEN** each of the 14 allergen codes is inserted for an ingredient
- **THEN** all inserts succeed

#### Scenario: Invalid or duplicate allergen
- **WHEN** the allergen `wheat` is inserted, or `milk` is inserted twice for the same ingredient
- **THEN** the insert is rejected

### Requirement: Recipe table
The database SHALL have a `recipe` table with `id` (text, primary key), `title` (text, required), `index_title` (text, optional: the part of the title the recipe is filed under, see `content-files`; the database does not check it), `description` (text, required), `servings` (integer > 0, required), `prep_minutes` (integer >= 0, required) and `cook_minutes` (integer >= 0, optional: null means no cooking).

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

### Requirement: Recipe classification columns
The `recipe` table SHALL also have `difficulty` (integer 1 to 5, required), `course_id` (required, foreign key to `course`), `source` (text, optional), `notes` (text, optional) and `photo` (text, optional, as for ingredients). Integer columns SHALL reject non-integer values.

#### Scenario: Non-integer values
- **WHEN** a recipe is inserted with `servings` 2.5, or `difficulty` 2.5, or `prep_minutes` `abc`
- **THEN** the insert is rejected

#### Scenario: Missing required column
- **WHEN** a recipe is inserted without `title`, `description`, `servings`, `prep_minutes`, `difficulty` or `course_id`
- **THEN** the insert is rejected

#### Scenario: Unknown course
- **WHEN** a recipe is inserted with a `course_id` that is not in `course`
- **THEN** the insert is rejected

### Requirement: Recipe ordered rows
The database SHALL store, per recipe, ordered rows in `recipe_tool`, `recipe_ingredient` and `recipe_step`; in all of them `position` is an integer >= 0 giving the order, unique per recipe.
| Table | Columns | Rules |
|---|---|---|
| `recipe_tool` | `recipe_id`, `position`, `tool_id` | `tool_id` is a foreign key to `tool`; a recipe has each tool at most once |
| `recipe_step` | `recipe_id`, `position`, `text` | `text` is required and not empty (not only spaces) |

#### Scenario: Order is kept
- **WHEN** three steps are inserted with positions 0, 1 and 2 in any insertion order
- **THEN** reading them ordered by `position` returns them in position order

#### Scenario: Duplicate position
- **WHEN** two tools, two ingredient lines or two steps of the same recipe are inserted with the same `position`
- **THEN** the second insert is rejected

#### Scenario: Invalid position
- **WHEN** a row of `recipe_tool`, `recipe_ingredient` or `recipe_step` is inserted with a negative `position`
- **THEN** the insert is rejected

#### Scenario: Empty step
- **WHEN** a step is inserted with text `` (empty) or `   ` (only spaces)
- **THEN** the insert is rejected

#### Scenario: Duplicate tool
- **WHEN** the same tool is inserted twice for the same recipe
- **THEN** the second insert is rejected

#### Scenario: Child of an unknown recipe
- **WHEN** a tool, an ingredient line or a step is inserted for a `recipe_id` that does not exist
- **THEN** the insert is rejected

### Requirement: Recipe ingredient line columns
`recipe_ingredient` SHALL have the columns `recipe_id`, `position`, `ingredient_id`, `quantity`, `unit_id` and `note`: `ingredient_id` is a required foreign key to `ingredient`; `quantity` is optional and, when set, a number > 0 (decimals allowed); `unit_id` is optional, a foreign key to `unit`, and requires a `quantity`; `note` is optional text.

#### Scenario: Decimal quantity
- **WHEN** a line is inserted with quantity 0.5
- **THEN** the insert succeeds and reading it returns 0.5

#### Scenario: Invalid quantity
- **WHEN** a line is inserted with quantity 0, -1 or `abc`
- **THEN** the insert is rejected

#### Scenario: Unit without quantity
- **WHEN** a line is inserted with a `unit_id` and no quantity
- **THEN** the insert is rejected

#### Scenario: Unknown ingredient or unit
- **WHEN** a line is inserted with an `ingredient_id` not in `ingredient` or a `unit_id` not in `unit`
- **THEN** the insert is rejected

### Requirement: Recipe ingredient line forms
An ingredient line SHALL read as: `quantity` and `unit_id` = "200 g"; `quantity` only = a count ("2 eggs"); neither = "to taste". The same ingredient MAY appear in several lines of one recipe.

#### Scenario: Three kinds of ingredient line
- **WHEN** lines are inserted with quantity 200 and unit `g`, with quantity 2 and no unit, and with neither
- **THEN** all inserts succeed

#### Scenario: Same ingredient twice
- **WHEN** two lines of the same recipe use the same ingredient, with different positions
- **THEN** both inserts succeed

### Requirement: Recipe without lines or steps
The database SHALL NOT require a recipe to have at least one ingredient line or one step (the import checks it).

#### Scenario: Recipe without lines or steps
- **WHEN** a recipe is inserted and no tool, ingredient line or step is added
- **THEN** the insert succeeds (the import enforces "at least one line and one step")
