## ADDED Requirements

### Requirement: Deleted ingredients are recorded
Every deleted ingredient SHALL add one entry with the time, who deleted it and its id, written together with the deletion. A refused or failed deletion SHALL add none, and neither SHALL restoring it.

#### Scenario: Ingredient deleted
- **WHEN** the owner deletes `aglio`
- **THEN** the log has one new entry, an ingredient deletion, with the owner as author and `aglio`
