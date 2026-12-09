## ADDED Requirements

### Requirement: Unit plurals
The import SHALL accept in the entries of `units.yaml` an optional field `plural`, a non-empty text (trimmed like every text). It SHALL report as errors a `plural` that is empty after trimming or is not a text, and a `plural` in any other list file (an unknown field there). After a successful import the `plural` column of `unit` holds the text of the field, or null when the entry has none.

#### Scenario: Plural stored
- **WHEN** `units.yaml` has `{id: spicchio, name: spicchio, plural: spicchi}` and `{id: g, name: g}` and the import runs
- **THEN** it succeeds and `unit` holds the plural `spicchi` for `spicchio` and null for `g`

#### Scenario: Invalid plural
- **WHEN** a unit has `plural: ""`, `plural: "  "` or `plural: 3`
- **THEN** each is reported as an error on its line and the database is left untouched

#### Scenario: Plural in another list
- **WHEN** `tools.yaml` has an entry `{id: forno, name: Forno, plural: forni}`
- **THEN** the import reports the unknown field `plural` on its line

#### Scenario: Plural is replaced on re-import
- **WHEN** a successful import is followed by a change of the plural of a unit (or its removal) and a new import
- **THEN** the database holds the new plural (or null)
