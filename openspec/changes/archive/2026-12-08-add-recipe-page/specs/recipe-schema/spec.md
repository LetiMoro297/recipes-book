## MODIFIED Requirements

### Requirement: Extensible lists
The database SHALL have these list tables, each with `id` (text, primary key) and `name` (text, required):

| Table | Other columns | Content |
|---|---|---|
| `ingredient_category` | `position` (integer, required: display order) | categories of ingredients |
| `course` | `position` (integer, required: display order) | courses (antipasto, primo, ...) |
| `tool` | none | tools (oven, pan, ...) |
| `unit` | `plural` (text, optional: the Italian plural of the name) | units (g, ml, spoon, clove, pinch, ...) |

Every `id` of every table in this capability is a text slug. The database SHALL NOT validate its format (the import does).

#### Scenario: Insert a list entry
- **WHEN** a row with `id`, `name` and, for `ingredient_category` and `course`, `position` is inserted in each list table
- **THEN** the insert succeeds

#### Scenario: Missing required column
- **WHEN** a row without `name` is inserted in a list table, or without `position` in `ingredient_category` or `course`
- **THEN** the insert is rejected

#### Scenario: Duplicate id
- **WHEN** a list entry is inserted with the `id` of an existing entry of the same table
- **THEN** the insert is rejected

#### Scenario: Unit plural
- **WHEN** a `unit` is inserted with a `plural`, and another without
- **THEN** both inserts succeed and the second has `plural` null; after the migrations are applied to a new database `unit` has the column `plural`
