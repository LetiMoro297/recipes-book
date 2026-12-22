## ADDED Requirements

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
