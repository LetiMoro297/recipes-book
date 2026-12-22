# Spec Delta

## ADDED Requirements

### Requirement: Adding is suspended
Until the site can add to the database, no page and no command SHALL add a recipe or an ingredient: nothing SHALL write a content file, a photo or a content row, apart from the first load (capability `content-import`).

#### Scenario: No way to add
- **WHEN** the save of the site's add pages is posted and `npm run content:add` is run
- **THEN** both refuse (capabilities `site-add-wizard` and `content-add-terminal`), and the content folder and the database are unchanged

#### Scenario: Documented
- **WHEN** `docs/content.md` is read
- **THEN** it says that the database is the source of truth, that editing the YAML files has no effect once they are loaded, and that adding is suspended until it returns on the site

## REMOVED Requirements

### Requirement: Single write seam
**Reason**: Content is no longer written to files (ADR 0005).
**Migration**: `cloud-add` writes to the database.

### Requirement: Refusals before writing
**Reason**: Nothing is saved.
**Migration**: None.

### Requirement: Write order and exclusive creation
**Reason**: No content file is created.
**Migration**: None.

### Requirement: Undo on failure
**Reason**: No content file is created.
**Migration**: None.

### Requirement: Import after writing
**Reason**: The content is loaded once.
**Migration**: None.

### Requirement: Import failure changes nothing
**Reason**: The import no longer follows a save.
**Migration**: The first load stays all or nothing (capability `content-import`).

### Requirement: Expected failures never throw
**Reason**: Nothing is saved.
**Migration**: None.

### Requirement: Photo folder of the saved items
**Reason**: The photo inbox is removed.
**Migration**: None.

### Requirement: Photos written with the content
**Reason**: Nothing is saved.
**Migration**: `cloud-add` stores photos in the database.
