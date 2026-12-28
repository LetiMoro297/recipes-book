# Spec Delta

## ADDED Requirements

### Requirement: The site writes no content file
Adding from the site SHALL NOT write any file.

#### Scenario: No file written
- **WHEN** a recipe and an ingredient are added with photos
- **THEN** the content and photos folders are unchanged

#### Scenario: Restart
- **WHEN** a recipe is added and the site is stopped and started again with `npm run dev`
- **THEN** the recipe is still there

## REMOVED Requirements

### Requirement: Content files untouched by the site
**Reason**: Part of it asks for documentation content; no test reads Markdown.
**Migration**: "The site writes no content file" keeps the behaviour; `docs/content.md` is checked by review.
