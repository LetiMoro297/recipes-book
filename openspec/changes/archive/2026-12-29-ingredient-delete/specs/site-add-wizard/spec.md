## MODIFIED Requirements

### Requirement: Ingredient of a line
The ingredient of a line SHALL be typed as a name, the ingredients not deleted offered as suggestions. A name whose id is one of them SHALL give its id. Any other name that gives an id, a deleted ingredient's included, SHALL be registered as a new ingredient (`addNewIngredient`), the line saying it is new; a name with no id SHALL be an error. A registration no line uses SHALL be dropped. The line SHALL NOT create the ingredient. An edit keeping a deleted ingredient follows `ingredient-delete`.

#### Scenario: An existing ingredient
- **WHEN** `submit` is called next for `ingredient` of entry 1 with `aglio`, and with `  Aglio `, the database having the ingredient Aglio (`aglio`)
- **THEN** both give the line `{ingredient: 'aglio'}` and `new_ingredients` stays absent or empty

#### Scenario: A new ingredient
- **WHEN** `submit` is called next for `ingredient` of entry 1 with `Peperoncino`, and `pendingOf` is read
- **THEN** the draft has the line `{ingredient: 'peperoncino'}` and `new_ingredients: {peperoncino: 'Peperoncino'}`, `pendingOf` gives `[{id: 'peperoncino', name: 'Peperoncino'}]`, and the screen's live note reads `"Peperoncino" non è tra gli ingredienti: sarà creato dopo la ricetta.`

#### Scenario: Used twice
- **WHEN** two lines are given the name `Peperoncino`
- **THEN** `new_ingredients` has one entry and `pendingOf` lists it once

#### Scenario: A name with no id
- **WHEN** `readInput` gets `???` for the ingredient
- **THEN** the error is "Il nome non dà un id: usa almeno una lettera o una cifra." and a blank gives "Questa risposta è obbligatoria."

#### Scenario: Renamed
- **WHEN** the line with the new `peperoncino` is edited to `Aglio`
- **THEN** `new_ingredients` no longer has `peperoncino` and `pendingOf` is empty

#### Scenario: The input
- **WHEN** the field `ingredient` of entry 1 is rendered with the ingredients Aglio and Farina and the line `{ingredient: 'aglio'}`
- **THEN** it has a text input holding "Aglio" and a `<datalist>` with the options "Aglio" and "Farina"

#### Scenario: Suggestions from the database (HTTP)
- **WHEN** `GET /aggiungi/ricetta/ingredients/1/ingredient` is requested for a database with the ingredient Aglio
- **THEN** the HTML has the `<datalist>` with "Aglio"

#### Scenario: Old name of a kept ingredient
- **WHEN** in an edit keeping the deleted `pomodoro`, last named "Pomodorino", "Pomodoro" is typed on a line
- **THEN** the error is `L'id "pomodoro" esiste già: scegli un altro nome.`
