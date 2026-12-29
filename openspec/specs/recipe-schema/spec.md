# recipe-schema Specification

## Purpose
Defines the domain tables of recipes, ingredients and their extensible lists, and the constraints the database enforces on them. The database is filled by the content import; checks SQLite cannot do simply are left to it.
## Requirements
### Requirement: Names are unique ignoring case
The `name` of an ingredient and the `name` of an entry of each list table SHALL be unique within its table, ignoring case. The recipe `title` SHALL NOT be constrained.

#### Scenario: Same name in another case
- **WHEN** an ingredient named `Uova` exists and an ingredient named `uova` is inserted
- **THEN** the insert is rejected

#### Scenario: Same name in a list
- **WHEN** a `unit` named `Grammo` exists and a `unit` named `GRAMMO` is inserted (same for `ingredient_category`, `course`, `tool`)
- **THEN** the insert is rejected

#### Scenario: Same name in different tables
- **WHEN** a `tool` and a `unit` have the same name
- **THEN** both inserts succeed

#### Scenario: Same recipe title
- **WHEN** two recipes with the same `title` and different `id` are inserted
- **THEN** both inserts succeed

### Requirement: Ingredients
The database SHALL have an `ingredient` table with `id` (text, primary key), `name` (text, required), `category_id` (required, foreign key to `ingredient_category`), `cost` (required: `low`, `medium` or `high`), `diet` (required: `vegan`, `vegetarian` or `none`), `description` (text, optional) and `photo` (text, optional: a file name set by the import when the photo exists). The allowed values of `cost` and `diet` SHALL be enforced by the database and defined once in code.

#### Scenario: Minimal ingredient
- **WHEN** an ingredient is inserted with only `id`, `name`, `category_id`, `cost` and `diet`
- **THEN** the insert succeeds and `description` and `photo` are null

#### Scenario: Invalid cost or diet
- **WHEN** an ingredient is inserted with `cost` `cheap` or `diet` `pescatarian`
- **THEN** the insert is rejected

#### Scenario: Missing required column
- **WHEN** an ingredient is inserted without `name`, `category_id`, `cost` or `diet`
- **THEN** the insert is rejected

#### Scenario: Unknown category
- **WHEN** an ingredient is inserted with a `category_id` that is not in `ingredient_category`
- **THEN** the insert is rejected

### Requirement: Deletion
Deleting a recipe SHALL delete its tools, ingredient lines and steps. Deleting an ingredient SHALL delete its months, origins and allergens. An ingredient used by a recipe line, a unit used by a recipe line, a tool used by a recipe, a course used by a recipe and an ingredient category used by an ingredient SHALL NOT be deletable.

#### Scenario: Delete a recipe
- **WHEN** a recipe with tools, ingredient lines and steps is deleted
- **THEN** its rows in `recipe_tool`, `recipe_ingredient` and `recipe_step` are gone, other recipes' rows are untouched, and the ingredients, units, tools and course it used still exist

#### Scenario: Delete an ingredient
- **WHEN** an ingredient with months, origins and allergens, used by no recipe, is deleted
- **THEN** its rows in `ingredient_month`, `ingredient_origin` and `ingredient_allergen` are gone

#### Scenario: Delete an ingredient in use
- **WHEN** an ingredient used by a recipe line is deleted
- **THEN** the delete is rejected and the ingredient, its months, origins and allergens and the line still exist

#### Scenario: Delete a list entry in use
- **WHEN** a unit used by a recipe line, a tool used by a recipe, a course used by a recipe, or a category used by an ingredient is deleted
- **THEN** the delete is rejected

#### Scenario: Delete a list entry not in use
- **WHEN** a unit, tool, course or category used by nothing is deleted
- **THEN** the delete succeeds

#### Scenario: Delete in two steps
- **WHEN** the only recipe using an ingredient is deleted, then the ingredient is deleted
- **THEN** both deletes succeed

### Requirement: Schema ships as a migration
The tables of this capability SHALL be created by a generated, committed migration applied by the existing mechanism, and SHALL exist after `npm run db:migrate` on a new database.

#### Scenario: Migrated database
- **WHEN** the migrations are applied to a new database
- **THEN** it has the tables `ingredient_category`, `course`, `tool`, `unit`, `ingredient`, `ingredient_month`, `ingredient_origin`, `ingredient_allergen`, `recipe`, `recipe_tool`, `recipe_ingredient` and `recipe_step`, and foreign key enforcement reports no violation (`PRAGMA foreign_key_check` is empty)

#### Scenario: Schema and migration agree
- **WHEN** `npm run db:generate` is run after the migration is committed
- **THEN** it reports no schema change and creates no file

### Requirement: Group column
The tables `recipe_ingredient` and `recipe_step` SHALL have an optional text column `group_name`: null means no group; when set it is not empty (not only spaces). The database SHALL NOT require all the rows of a recipe to have a group or none (the import checks it). The column is added by generated, committed migrations; existing rows get null.

#### Scenario: Line and step with a group
- **WHEN** an ingredient line and a step are inserted with `group_name` `Impasto`
- **THEN** both inserts succeed and reading them returns `Impasto`

#### Scenario: No group
- **WHEN** an ingredient line and a step are inserted without `group_name`
- **THEN** both inserts succeed and their `group_name` is null

#### Scenario: Empty group
- **WHEN** an ingredient line or a step is inserted with `group_name` `` (empty) or `   ` (only spaces)
- **THEN** the insert is rejected

#### Scenario: Mixed rows
- **WHEN** two steps of one recipe are inserted, one with `group_name` `Cottura` and one without
- **THEN** both inserts succeed

#### Scenario: Migrated database
- **WHEN** the migrations are applied to a new database, and to a database migrated before this change that holds ingredient lines and steps
- **THEN** `recipe_ingredient` and `recipe_step` have the column `group_name`, and the existing rows have it null

#### Scenario: Schema and migration agree
- **WHEN** `npm run db:generate` is run after the migration is committed
- **THEN** it reports no schema change and creates no file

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

### Requirement: Photo bytes tables
The database SHALL have a `recipe_photo` table and an `ingredient_photo` table, each holding at most one photo per item: the id of the recipe or ingredient (primary key and foreign key, deleted with it) and the photo bytes encoded as base64 text (required). The `photo` column of the item stays the sign that it has a photo.

#### Scenario: One photo per item
- **WHEN** a second row is inserted in `recipe_photo` for the same recipe, or in `ingredient_photo` for the same ingredient
- **THEN** the insert fails

#### Scenario: Photo of a missing item
- **WHEN** a photo row is inserted for an id that no recipe (respectively ingredient) has
- **THEN** the insert fails

#### Scenario: Deleted with its item
- **WHEN** a recipe that has a photo row is deleted
- **THEN** its `recipe_photo` row is gone

### Requirement: Declared absence of allergens
`ingredient` SHALL have the required boolean column `no_allergens`, false by default: true says that the ingredient was declared free of allergens. An ingredient with no `ingredient_allergen` row and `no_allergens` false has allergens "not stated". The migration that adds it SHALL NOT drop or recreate any table.

#### Scenario: Default
- **WHEN** an ingredient is inserted without `no_allergens`
- **THEN** its `no_allergens` is false

#### Scenario: Migrating a database with content
- **WHEN** the migration runs on a database with ingredients, with and without allergens, and recipes using them
- **THEN** every ingredient, allergen row and recipe line is still there, `no_allergens` is false for all, and `PRAGMA foreign_key_check` is empty

### Requirement: Recipe version
`recipe` SHALL have the required integer column `version`, 1 by default. A recipe added from the site SHALL start at a random series number times 1,000,000, plus 1, the series being from 1 to 1,000,000,000; recipes already stored or imported are of series 0. Every saved edit SHALL add one. The migration that added the column SHALL NOT drop or recreate any table.

#### Scenario: Existing database
- **WHEN** the migrations are applied to a database that holds recipes with lines, steps, tools and photos
- **THEN** each recipe has `version` 1 and no other row or value has changed

#### Scenario: Growing
- **WHEN** a recipe is added from the site and then edited twice
- **THEN** its `version` is s × 1,000,000 + 1, then + 2, then + 3, with the same series s of at least 1

#### Scenario: Added again
- **WHEN** a recipe is added, deleted and added again with the same title
- **THEN** the two have different series

### Requirement: Ingredient version
`ingredient` SHALL have the required integer column `version`, 1 by default, which grows by one at every saved edit. An ingredient added or restored from the site SHALL start at a random series number times 1,000,000, plus 1, as a recipe; those already stored or imported are of series 0. The migration that added the column SHALL NOT drop or recreate any table.

#### Scenario: Existing database
- **WHEN** the migrations are applied to a database that holds ingredients with months, origins, allergens and photos, used by recipes
- **THEN** each ingredient has `version` 1 and no other row or value has changed

#### Scenario: Growing
- **WHEN** an ingredient is added from the site and then edited twice
- **THEN** its `version` is s × 1,000,000 + 1, then + 2, then + 3, with the same series s of at least 1

#### Scenario: Added again
- **WHEN** an unused ingredient is added, deleted and added again
- **THEN** the two have different series

### Requirement: Deleted ingredient mark
`ingredient` SHALL have the required boolean column `deleted`, false by default. The migration that adds it SHALL NOT drop or recreate any table.

#### Scenario: Existing database with the mark
- **WHEN** the migrations are applied to a database that holds ingredients used by recipes
- **THEN** no ingredient is deleted and no other row or value has changed

