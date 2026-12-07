## ADDED Requirements

### Requirement: Content layout
The repository SHALL keep the content in a `content/` folder, committed in git, written in Italian with English YAML keys:

| Path | Content |
|---|---|
| `content/recipes/<id>.yaml` | one recipe per file |
| `content/ingredients/<id>.yaml` | one ingredient per file |
| `content/ingredient-categories.yaml`, `content/courses.yaml`, `content/tools.yaml`, `content/units.yaml` | the four extensible lists |
| `content/templates/recipe.yaml`, `content/templates/ingredient.yaml` | commented templates, never imported |

The folders `content/recipes/` and `content/ingredients/` SHALL exist in the repository without any file in them. The repository SHALL NOT ship any recipe or ingredient file. The import reads the four list files and the files of `recipes/` and `ingredients/`; the rest of `content/` (such as `templates/`) is ignored. All content files use the extension `.yaml`.

#### Scenario: Fresh clone
- **WHEN** the repository is cloned
- **THEN** `content/` has the four list files, the two templates and the two empty folders (kept by a `.gitkeep` file each), and no file in `content/recipes/` or `content/ingredients/` other than `.gitkeep`

#### Scenario: Content is not checked as code
- **WHEN** `npm run format:check` is run with a hand-written file in `content/recipes/` that is not formatted as Prettier would
- **THEN** the check does not report it (`content/` is listed in `.prettierignore`)

### Requirement: Ids
The `id` of a recipe or an ingredient SHALL be its file name without the `.yaml` extension. The `id` of an entry of a list file is its `id` field. Every id SHALL be made only of lowercase letters `a`–`z`, digits and hyphens (no spaces, no accents, no uppercase, not empty). Ids are Italian words (`verdura`, `primo`, `spaghetti-aglio-olio-peperoncino`); the codes fixed by the code stay English (`low`, `vegan`, `gluten`).

#### Scenario: Valid ids
- **WHEN** the files `content/ingredients/pomodoro-san-marzano.yaml` and `content/recipes/torta-2-cioccolati.yaml` exist
- **THEN** their ids are `pomodoro-san-marzano` and `torta-2-cioccolati`

### Requirement: List files
Each list file SHALL be a YAML list of entries, each with a required `id` (see Ids) and a required `name` (non-empty text). The ids are unique within a file and so are the names, ignoring case. For `ingredient-categories.yaml` and `courses.yaml` the order of the entries in the file is the display order (it becomes the `position` of the rows, from 0). The four files SHALL each have at least one entry.

#### Scenario: A list file
- **WHEN** `content/courses.yaml` starts with the entries `{id: antipasto, name: Antipasto}` and `{id: primo, name: Primo}`
- **THEN** after the import `course` has `antipasto` at position 0 and `primo` at position 1

### Requirement: Starter lists
The repository SHALL ship these lists, as `id` → `name`, in this order:

- `ingredient-categories.yaml`: `carne` Carne · `pesce` Pesce e frutti di mare · `uova` Uova · `latticini` Latticini e formaggi · `verdura` Verdura e ortaggi · `frutta` Frutta · `legumi` Legumi · `cereali` Cereali, pasta e farine · `frutta-secca` Frutta secca e semi · `erbe-e-spezie` Erbe aromatiche e spezie · `oli-e-condimenti` Oli, grassi e condimenti · `zuccheri` Zuccheri e dolcificanti · `altro` Altro.
- `courses.yaml`: `antipasto` Antipasto · `primo` Primo · `secondo` Secondo · `contorno` Contorno · `piatto-unico` Piatto unico · `lievitato` Pane, pizza e lievitati · `preparazione-base` Preparazione di base · `dolce` Dolce.
- `units.yaml`: `g` g · `kg` kg · `ml` ml · `l` l · `cucchiaio` cucchiaio · `cucchiaino` cucchiaino · `tazza` tazza · `bicchiere` bicchiere · `spicchio` spicchio · `pizzico` pizzico · `fetta` fetta · `foglia` foglia · `rametto` rametto · `mazzetto` mazzetto · `noce` noce · `bustina` bustina.
- `tools.yaml`: `forno` Forno · `padella` Padella · `pentola` Pentola · `casseruola` Casseruola · `teglia` Teglia · `frullatore` Frullatore · `frullatore-a-immersione` Frullatore a immersione · `planetaria` Planetaria · `frusta` Frusta · `mattarello` Mattarello · `colapasta` Colapasta · `setaccio` Setaccio · `grattugia` Grattugia · `mortaio` Mortaio · `pentola-a-pressione` Pentola a pressione.

The human extends the lists by adding entries to the files.

#### Scenario: Starter lists import
- **WHEN** the import runs on the repository's `content/` (no recipe, no ingredient)
- **THEN** it succeeds and the database has 13 categories, 8 courses, 16 units and 15 tools with the ids, names and order above, and no recipe or ingredient

### Requirement: Ingredient file
An ingredient file SHALL be a YAML mapping with exactly these fields:

| Field | Required | Value |
|---|---|---|
| `name` | yes | non-empty text, unique among ingredients ignoring case |
| `category` | yes | id of an entry of `ingredient-categories.yaml` |
| `cost` | yes | `low`, `medium` or `high` |
| `diet` | yes | `vegan`, `vegetarian` or `none` |
| `description` | no | non-empty text |
| `months` | no | list of month numbers 1–12 without repetition; no `months` means available all year |
| `origin` | no | list of ISO 3166-1 alpha-2 country codes in capital letters (`IT`), real countries, without repetition; the order written is kept |
| `allergens` | no | list of allergen codes of `src/lib/content-codes.ts`, without repetition |

An optional field that is written SHALL have a value (an empty text or an empty list is an error: remove the field). A field not in this table is an error.

#### Scenario: Complete ingredient
- **WHEN** an ingredient file has all the fields, with `months: [6, 7, 8]`, `origin: [IT, ES]` and `allergens: [milk]`
- **THEN** after the import the ingredient has its three months, its origins `IT` at position 0 and `ES` at position 1, and its allergen

#### Scenario: Minimal ingredient
- **WHEN** an ingredient file has only `name`, `category`, `cost` and `diet`
- **THEN** after the import the ingredient has no description, no month (all year), no origin and no allergen

### Requirement: Recipe file
A recipe file SHALL be a YAML mapping with exactly these fields:

| Field | Required | Value |
|---|---|---|
| `title` | yes | non-empty text |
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
- **THEN** after the import `cook_minutes`, `source`, `notes` and `photo` are null and the recipe has no tool

#### Scenario: Decimal quantity
- **WHEN** an ingredient line has `quantity: 0.5`
- **THEN** after the import the stored quantity is 0.5

### Requirement: Text is trimmed
The import SHALL remove the whitespace at the start and at the end of every text value before checking and storing it. Text in YAML must be a text value: a number or a list where a text is expected is an error.

#### Scenario: Multi-line text
- **WHEN** a step is written with a YAML block (`|`), ending with a line break
- **THEN** the stored step has no trailing line break and keeps its inner line breaks

### Requirement: Templates
`content/templates/recipe.yaml` and `content/templates/ingredient.yaml` SHALL be commented templates that the human copies to `content/recipes/<id>.yaml` or `content/ingredients/<id>.yaml` and fills. Together they SHALL mention every field of the requirements "Ingredient file" and "Recipe file" (active or as a commented line), explain it in a comment (required or optional, accepted values, an example), and explain the id rule and where the photo goes (with its accepted extensions). Their example values SHALL be valid with the starter lists: the recipe template uses the ingredient id `ingrediente-esempio` and the ingredient template copied under that id is valid, so the pair imports without error. The templates are not imported.

#### Scenario: Templates import
- **WHEN** the templates are copied as `content/recipes/ricetta-esempio.yaml` and `content/ingredients/ingrediente-esempio.yaml` next to the starter lists and the import runs
- **THEN** it succeeds with one recipe and one ingredient

#### Scenario: Every field is explained
- **WHEN** the text of the templates is read
- **THEN** each field name of the two field tables appears in it, in a template or comment

#### Scenario: Templates are not content
- **WHEN** the import runs on the repository's `content/`
- **THEN** nothing is imported from `content/templates/`

### Requirement: Photos
Photos SHALL NOT be in git: they live in `data/photos/` (git-ignored), in the subfolders `recipes/` and `ingredients/`. The photo of a recipe or ingredient is the file whose name without extension is its id and whose extension is `.jpg`, `.jpeg`, `.png` or `.webp` (the extension is compared ignoring case). A photo is optional, and the YAML files have no `photo` field. After the import the `photo` column holds the name of the photo file with its extension (`spaghetti.jpg`), or null.

#### Scenario: Recipe with a photo
- **WHEN** `content/recipes/lasagne.yaml` and `data/photos/recipes/lasagne.webp` exist
- **THEN** after the import the recipe has `photo` `lasagne.webp`

#### Scenario: No photo
- **WHEN** an ingredient file has no file with its id in `data/photos/ingredients/`, or `data/photos/` does not exist
- **THEN** its `photo` is null and no error is reported

#### Scenario: Photos are not in git
- **WHEN** a photo is added to `data/photos/recipes/`
- **THEN** `git status` does not list it

### Requirement: Configurable paths
The content folder SHALL come from the environment variable `CONTENT_PATH` (default `content`) and the photos folder from `PHOTOS_PATH` (default `data/photos`), both relative to the project root when not absolute, as `DATABASE_PATH` is.

#### Scenario: Custom paths
- **WHEN** the import runs with `CONTENT_PATH` and `PHOTOS_PATH` pointing to other folders
- **THEN** it reads only those folders
