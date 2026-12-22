# content-add-save Specification

## Purpose
Defines that adding recipes and ingredients is suspended: until the site can add to the database, nothing writes content apart from the first load.
## Requirements
### Requirement: Adding is suspended
Until the site can add to the database, no page and no command SHALL add a recipe or an ingredient: nothing SHALL write a content file, a photo or a content row, apart from the first load (capability `content-import`).

#### Scenario: No way to add
- **WHEN** the save of the site's add pages is posted and `npm run content:add` is run
- **THEN** both refuse (capabilities `site-add-wizard` and `content-add-terminal`), and the content folder and the database are unchanged

#### Scenario: Documented
- **WHEN** `docs/content.md` is read
- **THEN** it says that the database is the source of truth, that editing the YAML files has no effect once they are loaded, and that adding is suspended until it returns on the site

