## ADDED Requirements

### Requirement: Edit a recipe flow
The browser tests SHALL edit a recipe from its page, clicking the buttons at both widths, on a recipe of their own, so that neither a retry nor another project meets the changes of an earlier attempt.

#### Scenario: Answers and photo
- **WHEN** an editor clicks "Modifica" on the page of a recipe without a photo, changes the title and a line's quantity through their screens, chooses a photo and clicks "Salva le modifiche"
- **THEN** the same address shows the new title, the new quantity and the photo, served as `image/jpeg`

#### Scenario: Photo removed
- **WHEN** the editor opens the edit again, presses "Togli" on the current photo and saves
- **THEN** the recipe page shows no photo

#### Scenario: Concurrent save
- **WHEN** the edit is open in two pages, the first saves a title and then the second saves another
- **THEN** the second page shows the warning and stays on the summary; after "Annulla" and its confirmation the recipe page shows the first title

#### Scenario: No horizontal overflow
- **WHEN** the edit summary is shown with the current photo, at 360 and at 1280 px
- **THEN** the page is not wider than the viewport
