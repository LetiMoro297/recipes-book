# Spec Delta

## MODIFIED Requirements

### Requirement: Recipe YAML
`recipeToYaml(draft)` SHALL write the recipe file text: the fields in the order of the template, texts trimmed, skipped optional fields not written, lines as `ingredient`, `quantity`, `unit`, `note`, `group`, steps as plain texts or, when `steps_grouped`, as `group` and `text`, `group` written on lines only when `lines_grouped`. The text SHALL parse, with the import's reader, to the draft's values.

#### Scenario: Exact text
- **WHEN** the draft has title `Pasta al limone`, description `Un primo veloce.`, servings 2, prep_minutes 10, difficulty 1, course `primo`, tools `pentola`, a line `pasta` 200 `g`, a line `limone` and a step `Cuocere la pasta.`
- **THEN** the text is exactly: `title: Pasta al limone`, `description: Un primo veloce.`, `servings: 2`, `prep_minutes: 10`, `difficulty: 1`, `course: primo`, `tools: [pentola]`, `ingredients:`, `  - ingredient: pasta`, `    quantity: 200`, `    unit: g`, `  - ingredient: limone`, `steps:`, `  - Cuocere la pasta.`, each on its own line, with a final newline

#### Scenario: Awkward texts
- **WHEN** a note is `Si conserva: due giorni`, a title is `"Quattro" formaggi`, a step is `- da fare` and another is `yes`
- **THEN** the written text is quoted as needed and parsing it gives the same texts

#### Scenario: Groups
- **WHEN** `lines_grouped` is true and every line has a group, `steps_grouped` is false and steps carry groups
- **THEN** every line is written with its `group` and every step as a plain text, without group

#### Scenario: Group missing when grouped
- **WHEN** `steps_grouped` is true and one step has no group
- **THEN** that step is written without `group`, and the import's validation of the text reports its "needs a group" error

#### Scenario: Optional values
- **WHEN** `cook_minutes` is 0 and `source` is `   `
- **THEN** `cook_minutes: 0` is written and `source` is not

### Requirement: Existing ids are never overwritten
The check SHALL report as an error, in Italian, a draft whose id is empty or already used by a recipe or an ingredient of the database, or by another draft of the same addition. Nothing is renamed and no existing item is a candidate for editing.

#### Scenario: Existing recipe
- **WHEN** a recipe draft has the title `Pasta aglio olio` and `pasta-aglio-olio` exists
- **THEN** the check refuses it with `L'id "pasta-aglio-olio" esiste già: scegli un altro nome.`, linked to the title

#### Scenario: Existing ingredient and empty id
- **WHEN** an ingredient draft has the name `Aglio` and `aglio` exists, and another has the name `!!!`
- **THEN** each gives its own error, linked to the name

#### Scenario: Recipe and ingredient with the same id
- **WHEN** a recipe `Pesto` is checked and only an ingredient `pesto` exists
- **THEN** there is no error about the id

### Requirement: The core writes nothing
The draft, the catalogue, the parsers and the check of an addition SHALL write no file and no row of the database: only the save does (capability `content-add-save`).

#### Scenario: Content folder unchanged
- **WHEN** an addition is checked, with errors or without
- **THEN** the database and the content folder are unchanged, and no file is created

## REMOVED Requirements

### Requirement: Check with the import rules
**Reason**: The existing content is in the database, not in YAML files; the import's reader needs files and English messages.
**Migration**: "Rules of the full check".

### Requirement: Recipe and new ingredients together
**Reason**: The recipe and its new ingredients always arrive described, in one draft: placeholders have no use.
**Migration**: "Recipe checked with its new ingredients".

### Requirement: Existing content read
**Reason**: No file is read when adding.
**Migration**: The check reads the ids and names from the database.

## ADDED Requirements

### Requirement: Rules of the full check
An addition whose answers are valid one by one SHALL also be refused, in Italian and with the field to correct, when: an ingredient's name is used by another ingredient, ignoring case; the index title is not a part of the title; the index key does not start with a letter; tools, months, origins or allergens repeat a value. The verdict SHALL be the import's for the same content.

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

### Requirement: Recipe checked with its new ingredients
A recipe and the ingredients it creates SHALL be checked together, and all their errors reported at once. An error on an answer of a new ingredient SHALL name its entry in the list of new ingredients.

#### Scenario: Errors in both
- **WHEN** a recipe has an index title that is not in its title and its second new ingredient repeats an allergen
- **THEN** there are two errors, one on `index_title` and one on `new_ingredients`, entry 2, field `allergens`

### Requirement: Blank texts are missing answers
The parsers of untrusted drafts SHALL trim every text and treat one of only spaces as not answered.

#### Scenario: Required and optional
- **WHEN** a recipe is posted with the description `   `, and another with the source `   `
- **THEN** the first is refused with "Questa risposta è obbligatoria." on `description`, and the second is saved without a source
