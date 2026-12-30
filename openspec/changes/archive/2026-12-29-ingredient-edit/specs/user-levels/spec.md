## MODIFIED Requirements

### Requirement: Levels
Every user SHALL have one level: `read` (read), `add` (read and add) or `edit` (read, add and edit). A user can add with the level `add` or `edit`, and edit recipes and ingredients with the level `edit` (capabilities `recipe-edit`, `ingredient-edit`). The owner can always add and edit, whatever level is stored. The level SHALL be read at every request.

#### Scenario: Who can add
- **WHEN** `/aggiungi` is requested by users with the levels `read`, `add` and `edit`, and by the owner whose stored level is `read`
- **THEN** the first gets HTTP 404 and the other three HTTP 200

#### Scenario: Change at once
- **WHEN** the stored level of a signed-in user goes from `add` to `read` and they request `/aggiungi` with the same session
- **THEN** the answer is HTTP 404

#### Scenario: Editing taken away at once
- **WHEN** the stored level of a signed-in user goes from `edit` to `add` and they save an edit already open
- **THEN** the answer is HTTP 404 and the recipe or ingredient is unchanged
