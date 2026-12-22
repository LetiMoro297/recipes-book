## ADDED Requirements

### Requirement: Title initial on the title screen
Leaving the recipe's `title` screen SHALL store a valid title with its first letter capitalised, with "Avanti" and with "Precedente". Names of ingredients, new ones included, are stored as typed.

#### Scenario: Initial capitalised
- **WHEN** `submit` leaves the title screen with `torta al limone`, forwards and then backwards
- **THEN** both drafts have `title: 'Torta al limone'`

#### Scenario: Ingredient name unchanged
- **WHEN** `submit` leaves the ingredient flow's `name` screen with `aglio Rosso`
- **THEN** the draft has `name: 'aglio Rosso'`

### Requirement: Lower case suggestion on the title screen
When "Avanti" is pressed on a valid title for which the core suggests a lower case one, the wizard SHALL stay on the screen and show the buttons "Usa «<suggested>»" and "Tieni «<kept>»". Each stores its title and moves to the next screen. Changing the input SHALL remove them. It happens at every "Avanti", also for a title confirmed before. "Precedente" does not ask.

#### Scenario: Suggestion shown (manual)
- **WHEN** `torta al Cioccolato` is typed on `/aggiungi/ricetta/title` and "Avanti" is pressed
- **THEN** the screen stays and shows "Usa «Torta al cioccolato»" and "Tieni «Torta al Cioccolato»"; "Usa" moves to the next screen and the summary shows "Torta al cioccolato"

#### Scenario: Proper name kept (manual)
- **WHEN** `torta Sacher` is typed, "Avanti" and then "Tieni «Torta Sacher»" are pressed
- **THEN** the next screen opens and the summary shows "Torta Sacher"

#### Scenario: Input changed (manual)
- **WHEN** the buttons are shown and the title is changed to `Torta al limone`
- **THEN** the buttons disappear and "Avanti" moves to the next screen

#### Scenario: No suggestion (manual)
- **WHEN** `torta al limone` is typed and "Avanti" is pressed
- **THEN** the next screen opens at once and the summary shows "Torta al limone"
