## MODIFIED Requirements

### Requirement: One write seam
The pages of the flow, adding or editing, SHALL write nothing themselves: the action of the summary writes only through the save of `content-add-save` for an addition, and of `recipe-edit` or `ingredient-edit` for an edit. No module under `src/routes/` or `src/lib/add-content/` writes a file or a row of the database.

#### Scenario: No file writes
- **WHEN** the source files under `src/routes/` and `src/lib/add-content/` are read
- **THEN** none imports `node:fs` or `fs`, and none inserts, updates or deletes in the database; checked in a unit test
