## ADDED Requirements

### Requirement: Managed list entries are recorded
Every rename and every deletion of a course, category, unit or tool SHALL add one entry with the time, the owner, the list and the id of the entry, and for a replacement also the id of the entry that took its place, written together with the change. A refused or failed one, a rename that changes nothing and a move SHALL add none.

#### Scenario: Renamed, merged, deleted
- **WHEN** the owner renames the unit `fetta`, deletes the tool `pentolone` choosing `pentola` and deletes the unused course `secondo`
- **THEN** the log has three new entries by the owner: a rename with `units/fetta`, a deletion with `tools/pentolone>pentola` and a deletion with `courses/secondo`

#### Scenario: Nothing recorded
- **WHEN** a rename is refused as a duplicate, "Salva" is pressed with the name unchanged, a deletion is refused for lack of a replacement, and a course is moved
- **THEN** the log has no new entry
