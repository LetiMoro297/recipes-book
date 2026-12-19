## ADDED Requirements

### Requirement: Group checks
The import SHALL report as an error, on the line of the offending line or step: an ingredient line without `group` in a recipe where another line has one; a plain-text step in a recipe where another step has a group; in a step written as a mapping, a missing `group` or `text`, an unknown field, or an empty `group` or `text`. The error for an ungrouped line or plain step says that, when one line (or step) has a group, every one needs it.

#### Scenario: Ungrouped line among grouped ones
- **WHEN** a recipe has three ingredient lines, the first and the third with a `group` and the second, starting on line 14, without
- **THEN** the import reports one error, for that recipe file and line 14, saying that every ingredient line needs a group when one has it

#### Scenario: Plain step among grouped ones
- **WHEN** a recipe has the steps `{group: Impasto, text: Impastare.}` and, on line 22, the plain text `Infornare.`
- **THEN** the import reports one error, for that recipe file and line 22, saying that every step needs a group when one has it

#### Scenario: Step mapping with a missing field
- **WHEN** one step is the mapping `{group: Impasto}` and another the mapping `{text: Infornare.}`
- **THEN** the import reports the missing `text` of the first and the missing `group` of the second

#### Scenario: Empty group
- **WHEN** an ingredient line has `group: "  "` or a step has `group:` with no value
- **THEN** each is reported as an error on its line

#### Scenario: Unknown field in a step
- **WHEN** a step is the mapping `{group: Impasto, text: Impastare., nota: piano}`
- **THEN** the import reports the unknown field `nota` with its line

#### Scenario: Unquoted colon in a plain step
- **WHEN** in a recipe without step groups a step is written as `- Mescolare: poi aggiungere il sale`
- **THEN** the error for that step still says it must be a text and suggests quoting it

#### Scenario: Groups only on one side
- **WHEN** a recipe groups all its ingredient lines and none of its steps, and another recipe groups all its steps and none of its lines
- **THEN** no error is reported

#### Scenario: Existing content imports
- **WHEN** `npm run content:import` runs on the repository content, which has no group
- **THEN** it succeeds
