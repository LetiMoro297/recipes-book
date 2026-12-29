## MODIFIED Requirements

### Requirement: Ingredient file required fields
An ingredient file SHALL be a YAML mapping with exactly the fields below, those of "Ingredient optional fields" and `deleted` ("Deleted ingredient field"): any other field is an error.
| Field | Value |
|---|---|
| `name` | required: non-empty text, unique among ingredients ignoring case |
| `category` | required: id of an entry of `ingredient-categories.yaml` |
| `cost` | required: `low`, `medium` or `high` |
| `diet` | required: `vegan`, `vegetarian` or `none` |

#### Scenario: Minimal ingredient
- **WHEN** an ingredient file has only `name`, `category`, `cost` and `diet`
- **THEN** after the import the ingredient has no description, no month (all year), no origin and no allergen

## ADDED Requirements

### Requirement: Deleted ingredient field
An ingredient file SHALL accept `deleted: true`, which loads a deleted ingredient (capability `ingredient-delete`); any other value is an error. Recipe lines MAY refer to it. The ingredient template SHALL explain the field in a comment.

#### Scenario: Deleted ingredient loaded
- **WHEN** a content folder has `aglio.yaml` with `deleted: true` and a recipe using `aglio`
- **THEN** the import succeeds and that recipe shows the missing ingredient

#### Scenario: Wrong value
- **WHEN** an ingredient file has `deleted: false`
- **THEN** the import reports an error for that file and line
