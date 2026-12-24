## ADDED Requirements

### Requirement: Templates mark the kind of each value
The comment explaining a template field that takes neither a number nor a web address SHALL name its kind: `Fixed code` (written exactly as listed, never translated), `Id` (copied exactly from a list file or a file name) or `Italian text` (free). Each template SHALL explain, at the top, the kinds it uses. No comment SHALL present ids as English.

#### Scenario: Fixed codes
- **WHEN** the comments of `cost`, `diet`, `origin` and `allergens` in the ingredient template are read
- **THEN** each says `Fixed code`

#### Scenario: Ids
- **WHEN** the comments of `category` in the ingredient template and of `course`, `tools`, `ingredient` and `unit` in the recipe template are read
- **THEN** each says `Id`

#### Scenario: Italian text
- **WHEN** the comments of `name` and `description` in the ingredient template and of `title`, `index_title`, `description`, `source`, `notes`, `note`, `group` and the step `text` in the recipe template are read
- **THEN** each says `Italian text`

#### Scenario: Legend
- **WHEN** the comment block at the top of each template is read
- **THEN** the ingredient template explains `Fixed code`, `Id` and `Italian text`, and the recipe template explains `Id` and `Italian text`
