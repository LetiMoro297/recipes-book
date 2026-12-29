## MODIFIED Requirements

### Requirement: Existing ids are never overwritten
The check of an addition SHALL report as an error, in Italian, a draft whose id is empty or already used by a recipe or an ingredient of the database, or by another draft of the same addition. Nothing is renamed, and adding never edits an existing item. In an edit this holds for the new ingredients, not for the recipe or ingredient edited.

#### Scenario: Existing recipe
- **WHEN** a recipe draft has the title `Pasta aglio olio` and `pasta-aglio-olio` exists
- **THEN** the check refuses it with `L'id "pasta-aglio-olio" esiste già: scegli un altro nome.`, linked to the title

#### Scenario: Existing ingredient and empty id
- **WHEN** an ingredient draft has the name `Aglio` and `aglio` exists, and another has the name `!!!`
- **THEN** each gives its own error, linked to the name

#### Scenario: Recipe and ingredient with the same id
- **WHEN** a recipe `Pesto` is checked and only an ingredient `pesto` exists
- **THEN** there is no error about the id

## ADDED Requirements

### Requirement: Ingredient names are not confusable
The check of an addition SHALL also refuse a new ingredient whose id is the id of the name of an existing ingredient, with the error of an existing name, so that a typed name never means two ingredients.

#### Scenario: Name of a renamed ingredient
- **WHEN** the ingredient with id `pane` is named "Caffè" and a new ingredient "Caffe" is checked, alone or in a recipe
- **THEN** it is refused with `Esiste già un ingrediente di nome "Caffe": scegli un altro nome.`
