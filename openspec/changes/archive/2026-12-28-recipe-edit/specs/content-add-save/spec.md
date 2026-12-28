## MODIFIED Requirements

### Requirement: Conflict with another save
When someone else adds the same recipe or ingredient between the check and the write, the save of an addition SHALL write nothing and answer HTTP 400 with the errors of a new check, not a generic failure. An addition SHALL never overwrite anything existing; saving an edit is in capability `recipe-edit`.

#### Scenario: Same recipe at the same time
- **WHEN** two users who can add save a recipe with the same title at the same moment
- **THEN** one gets 303 and the other HTTP 400 with the error that the id already exists, linked to the title, and the stored recipe is wholly the first one's

#### Scenario: Same new ingredient at the same time
- **WHEN** the new ingredient "Peperoncino" of a recipe is added by someone else after the check
- **THEN** the answer is HTTP 400 with `"Peperoncino" è appena stato aggiunto da qualcun altro: salva di nuovo per usarlo.`, and saving the same draft again answers 303 with the recipe using the existing `peperoncino`, unchanged
