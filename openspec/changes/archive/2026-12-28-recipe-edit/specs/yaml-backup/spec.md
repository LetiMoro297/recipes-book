## ADDED Requirements

### Requirement: Photo removed during a backup
A photo removed from the site after the backup has listed it and before it has read it SHALL be left out, without failing the run.

#### Scenario: Removed in between
- **WHEN** a recipe is listed with a photo and the photo's row is gone when it is read
- **THEN** the backup succeeds, with the recipe's file and no photo file for it
