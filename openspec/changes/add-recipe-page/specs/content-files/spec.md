## MODIFIED Requirements

### Requirement: List files
Each list file SHALL be a YAML list of entries, each with a required `id` (see Ids) and a required `name` (non-empty text). The ids are unique within a file and so are the names, ignoring case. For `ingredient-categories.yaml` and `courses.yaml` the order of the entries in the file is the display order (it becomes the `position` of the rows, from 0). The entries of `units.yaml` MAY also have a `plural` (non-empty text): the Italian plural of the unit's `name`, used by the recipe page for quantities above 1 (`cucchiaio` → `cucchiai`); without it the `name` is used for every quantity. The other three list files have no `plural`. The header comment of `units.yaml` explains the field. The four files SHALL each have at least one entry.

#### Scenario: A list file
- **WHEN** `content/courses.yaml` starts with the entries `{id: antipasto, name: Antipasto}` and `{id: primo, name: Primo}`
- **THEN** after the import `course` has `antipasto` at position 0 and `primo` at position 1

#### Scenario: Unit with a plural
- **WHEN** `content/units.yaml` has the entries `{id: spicchio, name: spicchio, plural: spicchi}` and `{id: g, name: g}`
- **THEN** after the import the unit `spicchio` has the plural `spicchi` and `g` has none

#### Scenario: Starter plurals
- **WHEN** `content/units.yaml` of the repository is read
- **THEN** `cucchiaio`, `cucchiaino`, `tazza`, `bicchiere`, `spicchio`, `pizzico`, `fetta`, `foglia`, `rametto`, `mazzetto`, `noce` and `bustina` have the plurals `cucchiai`, `cucchiaini`, `tazze`, `bicchieri`, `spicchi`, `pizzichi`, `fette`, `foglie`, `rametti`, `mazzetti`, `noci` and `bustine`, and `g`, `kg`, `ml` and `l` have none
