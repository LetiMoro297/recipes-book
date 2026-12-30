## MODIFIED Requirements

### Requirement: Choices from the database
`readChoices(db)` SHALL return the courses, categories, units, tools and ingredients of the database, deleted ingredients aside, as `{id, name}` (a unit also with its `plural`), reading no file: courses and categories in their stored order (position, then id), the others in Italian alphabetical order of the name. `choicesOf(field, choices)` SHALL give the options of a choice field.

#### Scenario: Read from the database
- **WHEN** the database holds the courses `primo`, `dolce`, units `g`, `cucchiaio` (plural `cucchiai`) and two ingredients, and the content folder is missing
- **THEN** `readChoices` returns them, courses in the order `primo`, `dolce`, the units with the plural of `cucchiaio`, the ingredients alphabetical by name

#### Scenario: Stored order
- **WHEN** the courses `primo` and `dolce` have positions 5 and 2, and `antipasto` and `contorno` both have position 3
- **THEN** `readChoices` returns `dolce`, `antipasto`, `contorno`, `primo`

#### Scenario: Options of a field
- **WHEN** `choicesOf` is called for `course`, `unit` and `ingredient`
- **THEN** it returns the courses, the units and the ingredients of the given `Choices` as `{value, label}`
