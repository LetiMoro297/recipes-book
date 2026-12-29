## ADDED Requirements

### Requirement: Edit an ingredient flow
The browser tests SHALL edit an ingredient from its page, clicking the buttons at both widths, on an ingredient of their own, so that neither a retry nor another project meets the changes of an earlier attempt.

#### Scenario: Answer and photo
- **WHEN** an editor clicks "Modifica" on the page of an ingredient without a photo, changes its name through its screen, chooses a photo and clicks "Salva le modifiche"
- **THEN** the same address shows the new name and the photo, served as `image/jpeg`
