## ADDED Requirements

### Requirement: Edited ingredients are recorded
Every saved edit of an ingredient SHALL add one entry with the time, the user who edited it and the id of the ingredient, written together with the edit. A refused or failed edit SHALL add none.

#### Scenario: Ingredient edited
- **WHEN** "zoe" saves an edit of the ingredient `aglio`
- **THEN** the log has one new entry, an ingredient edit, with "zoe" as author and `aglio`

#### Scenario: Nothing recorded
- **WHEN** an ingredient edit is refused because of a wrong answer or of a concurrent save
- **THEN** the log has no new entry
