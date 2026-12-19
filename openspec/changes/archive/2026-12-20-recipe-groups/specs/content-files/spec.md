## MODIFIED Requirements

### Requirement: Recipe file
A recipe file SHALL be a YAML mapping with exactly these required fields and the optional ones of "Recipe optional fields": `title` and `description` (non-empty text), `servings` (whole number >= 1), `prep_minutes` (whole number >= 0), `difficulty` (whole number 1–5), `course` (id of `courses.yaml`), `ingredients` (list of at least one line, see "Recipe ingredient lines"), `steps` (list of at least one step, see "Recipe steps"). A field not in these lists is an error.

#### Scenario: Complete recipe
- **WHEN** a recipe file has every field, two tools, three ingredient lines (`quantity` and `unit`; `quantity` only; none of them) and two steps
- **THEN** after the import the recipe and its tools, lines and steps are stored in the written order, with `quantity` and `unit_id` null where not written

#### Scenario: Minimal recipe
- **WHEN** a recipe file has only the required fields, one ingredient line and one step
- **THEN** after the import `index_title`, `cook_minutes`, `source`, `notes` and `photo` are null and the recipe has no tool

#### Scenario: Decimal quantity
- **WHEN** an ingredient line has `quantity: 0.5`
- **THEN** after the import the stored quantity is 0.5

### Requirement: Templates
`content/templates/recipe.yaml` and `content/templates/ingredient.yaml` SHALL be commented templates, not imported, that the human copies to `content/recipes/<id>.yaml` or `content/ingredients/<id>.yaml` and fills. Together they SHALL mention every field of a recipe or ingredient file (active or commented) and explain it in a comment (required or optional, accepted values, an example), plus the id rule, the groups and where the photo goes (with its accepted extensions).

#### Scenario: Every field is explained
- **WHEN** the text of the templates is read
- **THEN** each field name of "Ingredient file", "Recipe file", "Recipe optional fields", "Recipe ingredient lines" and "Recipe steps" (including `group` and `text`) appears in it, in a template or comment

#### Scenario: Templates are not content
- **WHEN** the import runs on a content folder that also has `templates/recipe.yaml` and `templates/ingredient.yaml`
- **THEN** nothing is imported from `templates/`

#### Scenario: Templates import
- **WHEN** the templates are copied as `content/recipes/ricetta-esempio.yaml` and `content/ingredients/ingrediente-esempio.yaml` into a content folder whose lists have the entries `verdura`, `primo` and `g`, and the import runs
- **THEN** it succeeds with one recipe and one ingredient

## ADDED Requirements

### Requirement: Recipe optional fields
A recipe file MAY have these optional fields: `index_title` (see "Recipe index key"), `cook_minutes` (whole number >= 0; absent means no cooking), `source` and `notes` (non-empty text), `tools` (list of ids of `tools.yaml`, without repetition, order kept from position 0). As for ingredients, an optional field that is written SHALL have a value.

#### Scenario: Optional fields kept
- **WHEN** a recipe file has `cook_minutes: 10`, `source: Nonna`, `notes: Servire caldo` and `tools: [pentola, padella]`
- **THEN** after the import the recipe has these values and the tools `pentola` at position 0 and `padella` at position 1

### Requirement: Recipe ingredient lines
An ingredient line SHALL be a mapping with the fields `ingredient` (required: id of an ingredient file), `quantity` (optional: number > 0, decimals allowed), `unit` (optional: id of `units.yaml`, only with a `quantity`), `note` (optional: non-empty text) and `group` (optional: non-empty text, see "Recipe groups"). The same ingredient MAY appear in several lines, also in different groups. The order of the lines is kept (positions from 0).

#### Scenario: Grouped lines
- **WHEN** a recipe has the lines `farina` with `group: Impasto`, `uova` with `group: Impasto` and `zucchero` with `group: Crema`
- **THEN** after the import the three lines are stored in this order with the groups `Impasto`, `Impasto` and `Crema`

#### Scenario: Same ingredient in two groups
- **WHEN** a recipe has `uova` 2 in the group `Impasto` and `uova` 1 in the group `Crema`
- **THEN** the import succeeds and stores both lines, each with its quantity and group

#### Scenario: Lines without groups
- **WHEN** no ingredient line of a recipe has a `group`
- **THEN** the import succeeds and every stored line has no group (null)

### Requirement: Recipe steps
A step SHALL be written either as a non-empty text or, to give it a group, as a mapping with exactly the fields `group` (required: non-empty text, see "Recipe groups") and `text` (required: non-empty text). The order of the steps is kept (positions from 0).

#### Scenario: Plain steps
- **WHEN** a recipe has the steps `Bollire l'acqua.` and `Scolare la pasta.` written as texts
- **THEN** after the import both steps are stored in this order with no group (null)

#### Scenario: Grouped steps
- **WHEN** a recipe has the steps `{group: Impasto, text: Impastare.}`, `{group: Cottura, text: Infornare.}` and `{group: Impasto, text: Spolverare.}`
- **THEN** after the import the three steps are stored in this order with their texts and the groups `Impasto`, `Cottura` and `Impasto`

### Requirement: Recipe groups
Groups SHALL be optional, and independent for ingredient lines and for steps. In a recipe, either every ingredient line has a `group` or none has; likewise either every step has a `group` or none has (see `content-import`, "Group checks"). A group is free text, trimmed like every text; two lines or steps are in the same group when their group texts are identical. Lines or steps of one group need not be consecutive.

#### Scenario: Only the steps are grouped
- **WHEN** a recipe has steps with groups and ingredient lines without
- **THEN** the import succeeds

#### Scenario: Different names for lines and steps
- **WHEN** the ingredient lines of a recipe have the groups `Impasto` and `Crema` and its steps the groups `Preparazione` and `Cottura`
- **THEN** the import succeeds

#### Scenario: Group text is trimmed
- **WHEN** a line has `group: "  Impasto "`
- **THEN** its stored group is `Impasto`

#### Scenario: Case matters
- **WHEN** two consecutive steps have the groups `Impasto` and `impasto`
- **THEN** they are in two different groups

### Requirement: Templates import as they are
The active (uncommented) lines of the templates SHALL hold valid example values and optional fields SHALL be commented lines, so that copying a template and replacing only the example values of its active lines gives a file that imports without error. Values that refer to a list use ids of the starter lists (`verdura`, `primo`, `g`); the recipe template uses the ingredient id `ingrediente-esempio`, and the ingredient template copied under that id is valid.

#### Scenario: Grouped example imports
- **WHEN** in the copied recipe template the commented group examples (an ingredient line `group` and the grouped form of the steps) are uncommented as the template explains
- **THEN** the import succeeds and the recipe has its lines and steps with groups
