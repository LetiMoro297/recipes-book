## MODIFIED Requirements

### Requirement: Recipe file
A recipe file SHALL be a YAML mapping with exactly these fields:

| Field | Required | Value |
|---|---|---|
| `title` | yes | non-empty text |
| `index_title` | no | non-empty text: the part of the `title` the recipe is filed under (see "Recipe index key") |
| `description` | yes | non-empty text |
| `servings` | yes | whole number >= 1 |
| `prep_minutes` | yes | whole number >= 0 |
| `cook_minutes` | no | whole number >= 0; absent means no cooking |
| `difficulty` | yes | whole number 1–5 |
| `course` | yes | id of an entry of `courses.yaml` |
| `source` | no | non-empty text |
| `notes` | no | non-empty text |
| `tools` | no | list of ids of `tools.yaml`, without repetition |
| `ingredients` | yes | list of at least one ingredient line, see below |
| `steps` | yes | list of at least one non-empty text |

An ingredient line is a mapping with the fields `ingredient` (required: id of an ingredient file), `quantity` (optional: number > 0, decimals allowed), `unit` (optional: id of `units.yaml`, only with a `quantity`) and `note` (optional: non-empty text). The same ingredient MAY appear in several lines. The order of `tools`, `ingredients` and `steps` is kept (positions from 0). As for ingredients, an optional field that is written SHALL have a value and an unknown field is an error.

#### Scenario: Complete recipe
- **WHEN** a recipe file has every field, two tools, three ingredient lines (`quantity` and `unit`; `quantity` only; none of them) and two steps
- **THEN** after the import the recipe and its tools, lines and steps are stored in the written order, with `quantity` and `unit_id` null where not written

#### Scenario: Minimal recipe
- **WHEN** a recipe file has only the required fields, one ingredient line and one step
- **THEN** after the import `index_title`, `cook_minutes`, `source`, `notes` and `photo` are null and the recipe has no tool

#### Scenario: Decimal quantity
- **WHEN** an ingredient line has `quantity: 0.5`
- **THEN** after the import the stored quantity is 0.5

## ADDED Requirements

### Requirement: Recipe index key
The **index key** of a recipe SHALL be its `index_title` when written, otherwise its `title` (both trimmed). Recipes are sorted and filed in the card index by their index key. The `index_title` SHALL be a part of the `title`: it appears in the title as written, with the same letters, case, accents and spaces. The **index letter** of a recipe SHALL be the first character of its index key, folded to its base letter (accents removed: `À` → `A`, `é` → `E`) and in capital letters; it SHALL be one of `A`–`Z` (the import rejects any other key, see `content-import`). After the import the `index_title` column of `recipe` holds the field as written (trimmed), or null when it is absent; the index key and letter are derived from `title` and `index_title`, not stored.

#### Scenario: Index title given
- **WHEN** a recipe has `title: Pasta aglio e olio` and `index_title: aglio e olio`
- **THEN** the import succeeds, `recipe.index_title` is `aglio e olio`, the index key is `aglio e olio` and the index letter is `A`

#### Scenario: No index title
- **WHEN** a recipe has `title: Zuppa di farro` and no `index_title`
- **THEN** the import succeeds, `recipe.index_title` is null, the index key is `Zuppa di farro` and the index letter is `Z`

#### Scenario: Accented first letter
- **WHEN** a recipe has `title: Éclair al caffè` and no `index_title`, and another has `title: Torta Ópera` with `index_title: Ópera`
- **THEN** both import, and their index letters are `E` and `O`

#### Scenario: Whole title as index title
- **WHEN** a recipe has `title: Risotto` and `index_title: Risotto`
- **THEN** the import succeeds, the index key is `Risotto` and the index letter is `R`

#### Scenario: Index title trimmed
- **WHEN** a recipe has `title: Pasta aglio e olio` and `index_title: "  aglio e olio  "`
- **THEN** the import succeeds and `recipe.index_title` is `aglio e olio`
