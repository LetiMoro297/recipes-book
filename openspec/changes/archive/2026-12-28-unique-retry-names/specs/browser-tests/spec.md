## MODIFIED Requirements

### Requirement: Add a recipe flow
The browser tests SHALL add a recipe with a photo and a new ingredient through the wizard, from the home to the new recipe's page. A retry SHALL NOT fail because an earlier attempt on the same database saved the recipe and the ingredient.

#### Scenario: Recipe with a photo
- **WHEN** a user who can add clicks "+ Aggiungi" on the home, chooses a recipe, answers the screens with an existing ingredient, a new ingredient and a step, chooses a photo in the summary and presses "Salva la ricetta" (wizard buttons may be pressed from the keyboard)
- **THEN** the new recipe's page opens with its title, both ingredients and the step, and its photo is displayed and served as `image/jpeg`

#### Scenario: Draft gone after saving
- **WHEN** `/aggiungi` is opened after the save
- **THEN** it offers "Una ricetta" and no "Riprendi"

#### Scenario: No horizontal overflow
- **WHEN** the summary is shown with the photo chosen, at 360 and at 1280 px
- **THEN** the page is not wider than the viewport

#### Scenario: Retry after the save
- **GIVEN** an attempt of the test failed after its recipe and new ingredient were saved
- **WHEN** the test is retried on the same database
- **THEN** the recipe title and the new ingredient name differ from those of every earlier attempt and of the other projects, so the wizard asks to create the ingredient again
