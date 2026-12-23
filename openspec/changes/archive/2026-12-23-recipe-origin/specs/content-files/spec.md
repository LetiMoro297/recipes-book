## MODIFIED Requirements

### Requirement: Recipe optional fields
A recipe file MAY have these optional fields: `index_title` (see "Recipe index key and title"), `cook_minutes` (whole number >= 0; absent means no cooking), `source`, `link` and `notes` (non-empty text; `link` a web address), `tools` (list of ids of `tools.yaml`, without repetition, order kept from position 0). As for ingredients, an optional field that is written SHALL have a value.

#### Scenario: Optional fields kept
- **WHEN** a recipe file has `cook_minutes: 10`, `source: Nonna`, `link: https://example.com/pasta`, `notes: Servire caldo` and `tools: [pentola, padella]`
- **THEN** after the import the recipe has these values and the tools `pentola` at position 0 and `padella` at position 1

#### Scenario: Wrong link
- **WHEN** a recipe file has `link: javascript:alert(1)`, or `link: example.com/pasta`
- **THEN** the import reports an error on the line of `link` and writes nothing
