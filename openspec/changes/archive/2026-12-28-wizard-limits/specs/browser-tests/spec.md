## MODIFIED Requirements

### Requirement: Add a recipe flow
The browser tests SHALL add a recipe with a photo and a new ingredient through the wizard, from the home to the new recipe's page, clicking the wizard buttons at both widths.

#### Scenario: Recipe with a photo
- **WHEN** a user who can add clicks "+ Aggiungi" on the home, chooses a recipe, answers the screens with an existing ingredient, a new ingredient and a step, chooses a photo in the summary and clicks "Salva la ricetta"; "Avanti", "Salta" and "Salva la ricetta" are clicked, not pressed from the keyboard
- **THEN** the new recipe's page opens with its title, both ingredients and the step, and its photo is displayed and served as `image/jpeg`

#### Scenario: Draft gone after saving
- **WHEN** `/aggiungi` is opened after the save
- **THEN** it offers "Una ricetta" and no "Riprendi"

#### Scenario: No horizontal overflow
- **WHEN** the summary is shown with the photo chosen, at 360 and at 1280 px
- **THEN** the page is not wider than the viewport
