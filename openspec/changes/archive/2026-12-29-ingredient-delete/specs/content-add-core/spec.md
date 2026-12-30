## MODIFIED Requirements

### Requirement: Choices from the database
`readChoices(db)` SHALL return the courses, categories, units, tools and ingredients of the database, deleted ingredients aside, as `{id, name}` (a unit also with its `plural`), reading no file: courses and categories in their file order, the others in Italian alphabetical order of the name. `choicesOf(field, choices)` SHALL give the options of a choice field.

#### Scenario: Read from the database
- **WHEN** the database holds the courses `primo`, `dolce`, units `g`, `cucchiaio` (plural `cucchiai`) and two ingredients, and the content folder is missing
- **THEN** `readChoices` returns them, courses in the order `primo`, `dolce`, the units with the plural of `cucchiaio`, the ingredients alphabetical by name

#### Scenario: Options of a field
- **WHEN** `choicesOf` is called for `course`, `unit` and `ingredient`
- **THEN** it returns the courses, the units and the ingredients of the given `Choices` as `{value, label}`

### Requirement: Existing ids are never overwritten
The check of an addition SHALL report as an error, in Italian, a draft whose id is empty or already used by a recipe or an ingredient of the database, deleted ones included, or by another draft of the same addition. Nothing is renamed, and adding never edits an existing item, except that an ingredient named as a deleted one restores it (capability `ingredient-delete`). In an edit this holds for the new ingredients, not for the recipe or ingredient edited.

#### Scenario: Existing recipe
- **WHEN** a recipe draft has the title `Pasta aglio olio` and `pasta-aglio-olio` exists
- **THEN** the check refuses it with `L'id "pasta-aglio-olio" esiste già: scegli un altro nome.`, linked to the title

#### Scenario: Existing ingredient and empty id
- **WHEN** an ingredient draft has the name `Aglio` and `aglio` exists, and another has the name `!!!`
- **THEN** each gives its own error, linked to the name

#### Scenario: Recipe and ingredient with the same id
- **WHEN** a recipe `Pesto` is checked and only an ingredient `pesto` exists
- **THEN** there is no error about the id

#### Scenario: Deleted ingredient named again
- **WHEN** an ingredient draft has the name `Aglio` and `aglio` is deleted
- **THEN** there is no error and its row has the id `aglio`

### Requirement: Rules of the full check
An addition whose answers are valid one by one SHALL also be refused, in Italian and with the field to correct, when: an ingredient's name is used by another ingredient, ignoring case; the index title is not a part of the title; the index key does not start with a letter; tools, months, origins or allergens repeat a value. The verdict SHALL be the import's for the same content, except that an ingredient restoring a deleted one is accepted.

#### Scenario: Name already used
- **WHEN** the ingredient `LIMONE` is checked and an ingredient `Limone` exists under the id `agrume`
- **THEN** it is refused, with an error on the name

#### Scenario: Index title
- **WHEN** recipes titled `Pasta al limone` with the index title `Limone`, `4 formaggi` with none, and `4 formaggi` with the index title `formaggi` are checked
- **THEN** the first has an error on `index_title`, the second on `title`, and the third none

#### Scenario: Repeated values
- **WHEN** a recipe has the tools `forno`, `forno`, and an ingredient the months 1, 1
- **THEN** each is refused, with an error on `tools` and on `months`

#### Scenario: Same verdict as the import
- **WHEN** the valid and wrong drafts of these scenarios are checked, and their YAML is validated by the import beside the same existing content
- **THEN** the check accepts a draft exactly when the import reports no error

### Requirement: Ingredient names are not confusable
The check of an addition SHALL also refuse a new ingredient whose id is the id of the name of an existing ingredient, with the error of an existing name, so that a typed name never means two ingredients. A deleted ingredient named so is restored instead (capability `ingredient-delete`).

#### Scenario: Name of a renamed ingredient
- **WHEN** the ingredient with id `pane` is named "Caffè" and a new ingredient "Caffe" is checked, alone or in a recipe
- **THEN** it is refused with `Esiste già un ingrediente di nome "Caffe": scegli un altro nome.`
