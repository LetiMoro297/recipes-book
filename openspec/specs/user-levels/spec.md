# user-levels Specification

## Purpose
Defines what each signed-in user may do: the three levels, the one given by default, and the pages closed to who can only read.

## Requirements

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

### Requirement: Default level
A user registered through an invite SHALL have the level `add`. The users registered before levels existed SHALL get `add` too.

#### Scenario: New user
- **WHEN** an unknown account signs in through a valid invite
- **THEN** it is registered with the level `add`

#### Scenario: Existing database
- **WHEN** the migrations are applied to a database that holds users and sessions
- **THEN** each user has the level `add`, and no user or session is lost

### Requirement: Add pages closed to readers
For a signed-in user who cannot add, `/aggiungi` and every address and action below it SHALL answer HTTP 404 and change nothing. Reading pages and photos SHALL stay open to every level.

#### Scenario: Every add address
- **WHEN** a `read` user requests `/aggiungi`, `/aggiungi/ricetta`, `/aggiungi/ricetta/title`, `/aggiungi/ingrediente/riepilogo`, `/aggiungi/ricetta/ingredients/1/quantity`, and posts `?/save` to `/aggiungi/ricetta/riepilogo`
- **THEN** each answers HTTP 404

#### Scenario: Reading
- **WHEN** a `read` user requests `/`, `/schedario`, `/ingredienti`, an existing recipe page and an existing photo
- **THEN** each answers HTTP 200
