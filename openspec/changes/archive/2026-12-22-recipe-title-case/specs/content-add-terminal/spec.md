## ADDED Requirements

### Requirement: Title casing confirmation
Every time the `title` question of a recipe gets a valid answer, also when asked again after an error, the command SHALL capitalise its first letter. When the core suggests a lower case title, it SHALL ask `Scrivere «<suggested>» invece di «<kept>»? (s/n)`: yes takes the suggestion, no the kept title. Other questions, ingredient names included, are unchanged.

#### Scenario: Suggestion accepted
- **WHEN** `title` gets `torta al Cioccolato` and the confirmation `s`
- **THEN** the question is `Scrivere «Torta al cioccolato» invece di «Torta al Cioccolato»? (s/n)` and the draft's title is "Torta al cioccolato"

#### Scenario: Proper name kept
- **WHEN** `title` gets `torta Sacher` and the confirmation `n`
- **THEN** the draft's title is "Torta Sacher"

#### Scenario: Nothing to confirm
- **WHEN** `title` gets `torta al limone`
- **THEN** no confirmation is asked, the next question follows and the draft's title is "Torta al limone"

#### Scenario: Title asked again
- **WHEN** the check refuses the title because its id exists, and the new answer is `torta Bis` with the confirmation `s`
- **THEN** the draft's title is "Torta bis"
