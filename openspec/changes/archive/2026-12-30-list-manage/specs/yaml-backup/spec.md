## MODIFIED Requirements

### Requirement: Exported content
A backup SHALL hold every recipe and ingredient of the database as `recipes/<id>.yaml` and `ingredients/<id>.yaml`, and the lists as `ingredient-categories.yaml`, `courses.yaml`, `tools.yaml` and `units.yaml`, with the field names of the content files (capability `content-files`). Each recipe SHALL also have its `author`.

#### Scenario: Every field
- **WHEN** a database has a recipe with groups, tools, a link, notes and an author, and an ingredient with months, origin and allergens
- **THEN** their files hold those values, in the stored order of lines, steps, tools and origin, and the lists hold every entry, categories and courses in display order, units with their plural

#### Scenario: Same content
- **WHEN** the exported YAML files of a database with at least one entry in each list, without the `author` lines, are imported into an empty database
- **THEN** its content rows, photos aside, equal those of the exported database, `author` and the numbers of the positions aside: the order is the same, without the gaps that deleting or merging list entries leaves
