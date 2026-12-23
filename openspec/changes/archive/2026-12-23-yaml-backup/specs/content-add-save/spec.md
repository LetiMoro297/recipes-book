## MODIFIED Requirements

### Requirement: Content files untouched by the site
Adding from the site SHALL NOT write any file. `docs/content.md` SHALL say that the database is the source of truth, that editing the YAML files has no effect once they are loaded, and that content is added from the site.

#### Scenario: No file written
- **WHEN** a recipe and an ingredient are added with photos
- **THEN** the content and photos folders are unchanged

#### Scenario: Documented
- **WHEN** `docs/content.md` is read
- **THEN** it says so and no longer says that adding is suspended

#### Scenario: Restart
- **WHEN** a recipe is added and the site is stopped and started again with `npm run dev`
- **THEN** the recipe is still there
