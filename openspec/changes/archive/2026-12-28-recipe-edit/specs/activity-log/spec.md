## ADDED Requirements

### Requirement: Edited recipes are recorded
Every saved edit of a recipe SHALL add one entry with the time, the user who edited it and the id of the recipe, written together with the edit. A refused or failed edit SHALL add none.

#### Scenario: Recipe edited
- **WHEN** "zoe" saves an edit of the recipe `torta`
- **THEN** the log has one new entry, an edit, with "zoe" as author and `torta`

#### Scenario: Nothing recorded
- **WHEN** an edit is refused because of a wrong answer or of a concurrent save
- **THEN** the log has no new entry
