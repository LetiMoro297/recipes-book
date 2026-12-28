## MODIFIED Requirements

### Requirement: Recipe file
A recipe file SHALL be a YAML mapping with exactly these required fields and the optional ones of "Recipe optional fields": `title` and `description` (non-empty text), `servings` (whole number 1–30), `prep_minutes` (whole number 0–2880), `difficulty` (whole number 1–5), `course` (id of `courses.yaml`), `ingredients` (list of at least one line, see "Recipe ingredient lines"), `steps` (list of at least one step, see "Recipe steps"). A field not in these lists is an error.

#### Scenario: Complete recipe
- **WHEN** a recipe file has every field, two tools, three ingredient lines (`quantity` and `unit`; `quantity` only; none of them) and two steps
- **THEN** after the import the recipe and its tools, lines and steps are stored in the written order, with `quantity` and `unit_id` null where not written

#### Scenario: Minimal recipe
- **WHEN** a recipe file has only the required fields, one ingredient line and one step
- **THEN** after the import `index_title`, `cook_minutes`, `source`, `notes` and `photo` are null and the recipe has no tool

#### Scenario: Decimal quantity
- **WHEN** an ingredient line has `quantity: 0.5`
- **THEN** after the import the stored quantity is 0.5

### Requirement: Recipe optional fields
A recipe file MAY have these optional fields: `index_title` (see "Recipe index key and title"), `cook_minutes` (whole number 0–2880; absent means no cooking), `source`, `link` and `notes` (non-empty text; `link` a web address), `tools` (list of ids of `tools.yaml`, without repetition, order kept from position 0). As for ingredients, an optional field that is written SHALL have a value.

#### Scenario: Optional fields kept
- **WHEN** a recipe file has `cook_minutes: 10`, `source: Nonna`, `link: https://example.com/pasta`, `notes: Servire caldo` and `tools: [pentola, padella]`
- **THEN** after the import the recipe has these values and the tools `pentola` at position 0 and `padella` at position 1

#### Scenario: Wrong link
- **WHEN** a recipe file has `link: javascript:alert(1)`, or `link: example.com/pasta`
- **THEN** the import reports an error on the line of `link` and writes nothing
