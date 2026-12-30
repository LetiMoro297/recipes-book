## MODIFIED Requirements

### Requirement: Recipe version
`recipe` SHALL have the required integer column `version`, 1 by default. A recipe added from the site SHALL start at a random series number times 1,000,000, plus 1, the series being from 1 to 1,000,000,000; recipes already stored or imported are of series 0. Every saved edit SHALL add one. The migration that added the column SHALL NOT drop or recreate any table.

#### Scenario: Existing database
- **WHEN** the migrations are applied to a database that holds recipes with lines, steps, tools and photos
- **THEN** each recipe has `version` 1 and no other row or value has changed

#### Scenario: Growing
- **WHEN** a recipe is added from the site and then edited twice
- **THEN** its `version` is s × 1,000,000 + 1, then + 2, then + 3, with the same series s of at least 1

#### Scenario: Added again
- **WHEN** a recipe is added, deleted and added again with the same title
- **THEN** the two have different series
