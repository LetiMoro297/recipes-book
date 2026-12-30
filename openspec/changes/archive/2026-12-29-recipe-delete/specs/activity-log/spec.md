## ADDED Requirements

### Requirement: Deleted recipes are recorded
Every deleted recipe SHALL add one entry with the time, who deleted it and the id of the recipe, written together with the deletion. A refused or failed deletion SHALL add none. The earlier entries of that recipe SHALL stay.

#### Scenario: Recipe deleted
- **WHEN** the owner deletes the recipe `torta`, which the log says was added and edited
- **THEN** the log has one new entry, a deletion, with the owner as author and `torta`, and the earlier two are unchanged

#### Scenario: Nothing recorded
- **WHEN** a user who is not the owner tries to delete `torta`, or the owner posts the deletion of an unknown recipe
- **THEN** the log has no new entry
