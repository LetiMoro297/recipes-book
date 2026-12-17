# content-files Specification

## Purpose
Defines the content files: the layout of `content/`, ids, list files, the recipe and ingredient file formats, the templates and the photo convention. The files are the source of truth (ADR 0002).

## Requirements
### Requirement: Content layout
The repository SHALL keep the content in a `content/` folder, committed in git, written in Italian with English YAML keys:

| Path | Content |
|---|---|
| `content/recipes/<id>.yaml` | one recipe per file |
| `content/ingredients/<id>.yaml` | one ingredient per file |
| `content/ingredient-categories.yaml`, `content/courses.yaml`, `content/tools.yaml`, `content/units.yaml` | the four extensible lists |
| `content/templates/recipe.yaml`, `content/templates/ingredient.yaml` | commented templates, never imported |

The folders `content/recipes/` and `content/ingredients/` SHALL exist in the repository (a `.gitkeep` file keeps one of them while it is empty). The import reads the four list files and the files of `recipes/` and `ingredients/`; the rest of `content/` (such as `templates/`) is ignored. All content files use the extension `.yaml`.

#### Scenario: Layout in the repository
- **WHEN** the repository is cloned
- **THEN** `content/` has the four list files, the two templates, and the folders `recipes/` and `ingredients/` (what the files contain is up to the human)

#### Scenario: Content is not checked as code
- **WHEN** `npm run format:check` is run with a hand-written file in `content/recipes/` that is not formatted as Prettier would
- **THEN** the check does not report it (`content/` is listed in `.prettierignore`)

### Requirement: Ids
The `id` of a recipe or an ingredient SHALL be its file name without the `.yaml` extension. The `id` of an entry of a list file is its `id` field. Every id SHALL be made only of lowercase letters `a`–`z`, digits and hyphens (no spaces, no accents, no uppercase, not empty). Ids are Italian words (`verdura`, `primo`, `spaghetti-aglio-olio-peperoncino`); the codes fixed by the code stay English (`low`, `vegan`, `gluten`).

#### Scenario: Valid ids
- **WHEN** the files `content/ingredients/pomodoro-san-marzano.yaml` and `content/recipes/torta-2-cioccolati.yaml` exist
- **THEN** their ids are `pomodoro-san-marzano` and `torta-2-cioccolati`

### Requirement: List files
Each list file SHALL be a YAML list of entries, each with a required `id` (see Ids) and a required `name` (non-empty text). The ids are unique within a file and so are the names, ignoring case. For `ingredient-categories.yaml` and `courses.yaml` the order of the entries in the file is the display order (it becomes the `position` of the rows, from 0). The entries of `units.yaml` MAY also have a `plural` (non-empty text): the Italian plural of the unit's `name`, used by the recipe page for quantities above 1 (`cucchiaio` → `cucchiai`); without it the `name` is used for every quantity. The other three list files have no `plural`. The header comment of `units.yaml` explains the field. The four files SHALL each have at least one entry.

#### Scenario: A list file
- **WHEN** `content/courses.yaml` starts with the entries `{id: antipasto, name: Antipasto}` and `{id: primo, name: Primo}`
- **THEN** after the import `course` has `antipasto` at position 0 and `primo` at position 1

#### Scenario: Unit with a plural
- **WHEN** `content/units.yaml` has the entries `{id: spicchio, name: spicchio, plural: spicchi}` and `{id: g, name: g}`
- **THEN** after the import the unit `spicchio` has the plural `spicchi` and `g` has none

#### Scenario: Starter plurals
- **WHEN** `content/units.yaml` of the repository is read
- **THEN** `cucchiaio`, `cucchiaino`, `tazza`, `bicchiere`, `spicchio`, `pizzico`, `fetta`, `foglia`, `rametto`, `mazzetto`, `noce` and `bustina` have the plurals `cucchiai`, `cucchiaini`, `tazze`, `bicchieri`, `spicchi`, `pizzichi`, `fette`, `foglie`, `rametti`, `mazzetti`, `noci` and `bustine`, and `g`, `kg`, `ml` and `l` have none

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

### Requirement: Text is trimmed
The import SHALL remove the whitespace at the start and at the end of every text value before checking and storing it. Text in YAML must be a text value: a number or a list where a text is expected is an error.

#### Scenario: Multi-line text
- **WHEN** a step is written with a YAML block (`|`), ending with a line break
- **THEN** the stored step has no trailing line break and keeps its inner line breaks

### Requirement: Templates
`content/templates/recipe.yaml` and `content/templates/ingredient.yaml` SHALL be commented templates that the human copies to `content/recipes/<id>.yaml` or `content/ingredients/<id>.yaml` and fills. Together they SHALL mention every field of the requirements "Ingredient file" and "Recipe file" (active or as a commented line), explain it in a comment (required or optional, accepted values, an example), and explain the id rule and where the photo goes (with its accepted extensions). Their active (uncommented) lines SHALL hold example values that are valid, and optional fields SHALL be commented lines, so that copying a template and replacing only the example values of its active lines gives a file that imports without error. The example values that refer to a list use ids of the starter lists (`verdura`, `primo`, `g`); the recipe template uses the ingredient id `ingrediente-esempio`, and the ingredient template copied under that id is valid, so the pair imports without error. The templates are not imported.

#### Scenario: Templates import
- **WHEN** the templates are copied as `content/recipes/ricetta-esempio.yaml` and `content/ingredients/ingrediente-esempio.yaml` into a content folder whose lists have the entries `verdura`, `primo` and `g`, and the import runs
- **THEN** it succeeds with one recipe and one ingredient

#### Scenario: Every field is explained
- **WHEN** the text of the templates is read
- **THEN** each field name of the two field tables appears in it, in a template or comment

#### Scenario: Templates are not content
- **WHEN** the import runs on a content folder that also has `templates/recipe.yaml` and `templates/ingredient.yaml`
- **THEN** nothing is imported from `templates/`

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
