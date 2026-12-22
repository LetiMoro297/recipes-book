# content-files Specification

## Purpose
Defines the content files, the format of the first load of the database: the layout of `content/`, ids, list files, the recipe and ingredient file formats, the templates and the photo convention. Once loaded, the database is the source of truth (ADR 0005).
## Requirements
### Requirement: Ids
The `id` of a recipe or an ingredient SHALL be its file name without the `.yaml` extension. The `id` of an entry of a list file is its `id` field. Every id SHALL be made only of lowercase letters `a`–`z`, digits and hyphens (no spaces, no accents, no uppercase, not empty). Ids are Italian words (`verdura`, `primo`, `spaghetti-aglio-olio-peperoncino`); the codes fixed by the code stay English (`low`, `vegan`, `gluten`).

#### Scenario: Valid ids
- **WHEN** the files `content/ingredients/pomodoro-san-marzano.yaml` and `content/recipes/torta-2-cioccolati.yaml` exist
- **THEN** their ids are `pomodoro-san-marzano` and `torta-2-cioccolati`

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

### Requirement: Text is trimmed
The import SHALL remove the whitespace at the start and at the end of every text value before checking and storing it. Text in YAML must be a text value: a number or a list where a text is expected is an error.

#### Scenario: Multi-line text
- **WHEN** a step is written with a YAML block (`|`), ending with a line break
- **THEN** the stored step has no trailing line break and keeps its inner line breaks

### Requirement: Templates
`content/templates/recipe.yaml` and `content/templates/ingredient.yaml` SHALL be commented templates, not imported, that the human copies to `content/recipes/<id>.yaml` or `content/ingredients/<id>.yaml` and fills. Together they SHALL mention every field of a recipe or ingredient file (active or commented) and explain it in a comment (required or optional, accepted values, an example), plus the id rule, the groups and where the photo goes (with its accepted extensions).

#### Scenario: Every field is explained
- **WHEN** the text of the templates is read
- **THEN** each field name of "Ingredient file required fields", "Ingredient optional fields", "Ingredient origin and allergens", "Recipe file", "Recipe optional fields", "Recipe ingredient lines" and "Recipe steps" (including `group` and `text`) appears in it, in a template or comment

#### Scenario: Templates are not content
- **WHEN** the import runs on a content folder that also has `templates/recipe.yaml` and `templates/ingredient.yaml`
- **THEN** nothing is imported from `templates/`

#### Scenario: Templates import
- **WHEN** the templates are copied as `content/recipes/ricetta-esempio.yaml` and `content/ingredients/ingrediente-esempio.yaml` into a content folder whose lists have the entries `verdura`, `primo` and `g`, and the import runs
- **THEN** it succeeds with one recipe and one ingredient

### Requirement: Configurable paths
The content folder SHALL come from the environment variable `CONTENT_PATH` (default `content`), the photos folder from `PHOTOS_PATH` (default `content/photos`) and the photo inbox from `PHOTOS_INBOX_PATH` (default `data/photos`), all relative to the project root when not absolute, as `DATABASE_PATH` is.

#### Scenario: Custom paths
- **WHEN** the import runs with `CONTENT_PATH`, `PHOTOS_PATH` and `PHOTOS_INBOX_PATH` pointing to other folders
- **THEN** it reads and writes only those folders

#### Scenario: Default photos folder
- **WHEN** `PHOTOS_PATH` is unset
- **THEN** the photos folder is `content/photos`

#### Scenario: Default photo inbox
- **WHEN** `PHOTOS_INBOX_PATH` is unset
- **THEN** the photo inbox is `data/photos`

### Requirement: Recipe optional fields
A recipe file MAY have these optional fields: `index_title` (see "Recipe index key and title"), `cook_minutes` (whole number >= 0; absent means no cooking), `source` and `notes` (non-empty text), `tools` (list of ids of `tools.yaml`, without repetition, order kept from position 0). As for ingredients, an optional field that is written SHALL have a value.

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

### Requirement: Content folder layout
The repository SHALL keep the content in a `content/` folder, committed in git, written in Italian with English YAML keys:
| Path | Content |
|---|---|
| `content/recipes/<id>.yaml` | one recipe per file |
| `content/ingredients/<id>.yaml` | one ingredient per file |
| `content/ingredient-categories.yaml`, `content/courses.yaml`, `content/tools.yaml`, `content/units.yaml` | the four extensible lists |

#### Scenario: Layout in the repository
- **WHEN** the repository is cloned
- **THEN** `content/` has the four list files, the two templates, and the folders `recipes/` and `ingredients/` (what the files contain is up to the human)

### Requirement: Content folders and files
The folders `content/recipes/` and `content/ingredients/` SHALL exist in the repository (a `.gitkeep` file keeps one of them while it is empty). The import reads the four list files and the files of `recipes/` and `ingredients/`; the rest of `content/` (such as `templates/`) is ignored. All content files use the extension `.yaml`. The commented templates `content/templates/recipe.yaml` and `content/templates/ingredient.yaml` are never imported.

#### Scenario: Content is not checked as code
- **WHEN** `npm run format:check` is run with a hand-written file in `content/recipes/` that is not formatted as Prettier would
- **THEN** the check does not report it (`content/` is listed in `.prettierignore`)

### Requirement: List file entries
Each list file SHALL be a YAML list of entries, each with a required `id` (see Ids) and a required `name` (non-empty text). The ids are unique within a file and so are the names, ignoring case. For `ingredient-categories.yaml` and `courses.yaml` the order of the entries in the file is the display order (it becomes the `position` of the rows, from 0). The four files SHALL each have at least one entry.

#### Scenario: A list file
- **WHEN** `content/courses.yaml` starts with the entries `{id: antipasto, name: Antipasto}` and `{id: primo, name: Primo}`
- **THEN** after the import `course` has `antipasto` at position 0 and `primo` at position 1

### Requirement: Unit plurals in the list file
The entries of `units.yaml` MAY also have a `plural` (non-empty text): the Italian plural of the unit's `name`, used by the recipe page for quantities above 1 (`cucchiaio` → `cucchiai`); without it the `name` is used for every quantity. The other three list files SHALL have no `plural`. The header comment of `units.yaml` explains the field.

#### Scenario: Unit with a plural
- **WHEN** `content/units.yaml` has the entries `{id: spicchio, name: spicchio, plural: spicchi}` and `{id: g, name: g}`
- **THEN** after the import the unit `spicchio` has the plural `spicchi` and `g` has none

#### Scenario: Starter plurals
- **WHEN** `content/units.yaml` of the repository is read
- **THEN** `cucchiaio`, `cucchiaino`, `tazza`, `bicchiere`, `spicchio`, `pizzico`, `fetta`, `foglia`, `rametto`, `mazzetto`, `noce` and `bustina` have the plurals `cucchiai`, `cucchiaini`, `tazze`, `bicchieri`, `spicchi`, `pizzichi`, `fette`, `foglie`, `rametti`, `mazzetti`, `noci` and `bustine`, and `g`, `kg`, `ml` and `l` have none

### Requirement: Ingredient file required fields
An ingredient file SHALL be a YAML mapping with exactly the fields below and those of "Ingredient optional fields": any other field is an error.
| Field | Value |
|---|---|
| `name` | required: non-empty text, unique among ingredients ignoring case |
| `category` | required: id of an entry of `ingredient-categories.yaml` |
| `cost` | required: `low`, `medium` or `high` |
| `diet` | required: `vegan`, `vegetarian` or `none` |

#### Scenario: Minimal ingredient
- **WHEN** an ingredient file has only `name`, `category`, `cost` and `diet`
- **THEN** after the import the ingredient has no description, no month (all year), no origin and no allergen

### Requirement: Ingredient optional fields
An ingredient file SHALL accept the optional fields `description` (non-empty text) and `months` (list of month numbers 1–12 without repetition; no `months` means available all year). Every optional field of an ingredient file (also `origin` and `allergens`) that is written SHALL have a value (an empty text or an empty list is an error: remove the field).

#### Scenario: Complete ingredient
- **WHEN** an ingredient file has all the fields, with `months: [6, 7, 8]`, `origin: [IT, ES]` and `allergens: [milk]`
- **THEN** after the import the ingredient has its three months, its origins `IT` at position 0 and `ES` at position 1, and its allergen

### Requirement: Ingredient origin and allergens
An ingredient file SHALL accept the optional fields `origin` (list of ISO 3166-1 alpha-2 country codes in capital letters (`IT`), real countries, without repetition; the order written is kept) and `allergens` (list of allergen codes of `src/lib/content-codes.ts`, without repetition).

#### Scenario: Origin and allergens
- **WHEN** an ingredient file has `origin` with `IT` then `FR` and `allergens` with `milk`
- **THEN** after the import the ingredient has the origins `IT` then `FR` in the order written and the allergen `milk`

### Requirement: Recipe index key and title
The **index key** of a recipe SHALL be its `index_title` when written, otherwise its `title` (both trimmed). Recipes are sorted and filed in the card index by their index key. The `index_title` SHALL be a part of the `title`: it appears in the title as written, with the same letters, case, accents and spaces.

#### Scenario: Index title given
- **WHEN** a recipe has `title: Pasta aglio e olio` and `index_title: aglio e olio`
- **THEN** the import succeeds, `recipe.index_title` is `aglio e olio`, the index key is `aglio e olio` and the index letter is `A`

#### Scenario: No index title
- **WHEN** a recipe has `title: Zuppa di farro` and no `index_title`
- **THEN** the import succeeds, `recipe.index_title` is null, the index key is `Zuppa di farro` and the index letter is `Z`

#### Scenario: Whole title as index title
- **WHEN** a recipe has `title: Risotto` and `index_title: Risotto`
- **THEN** the import succeeds, the index key is `Risotto` and the index letter is `R`

### Requirement: Recipe index letter
The **index letter** of a recipe SHALL be the first character of its index key, folded to its base letter (accents removed: `À` → `A`, `é` → `E`) and in capital letters; it SHALL be one of `A`–`Z` (the import rejects any other key, see `content-import`).

#### Scenario: Accented first letter
- **WHEN** a recipe has `title: Éclair al caffè` and no `index_title`, and another has `title: Torta Ópera` with `index_title: Ópera`
- **THEN** both import, and their index letters are `E` and `O`

### Requirement: Recipe index title column
After the import the `index_title` column of `recipe` SHALL hold the field as written (trimmed), or null when it is absent; the index key and letter are derived from `title` and `index_title`, not stored.

#### Scenario: Index title trimmed
- **WHEN** a recipe has `title: Pasta aglio e olio` and `index_title: "  aglio e olio  "`
- **THEN** the import succeeds and `recipe.index_title` is `aglio e olio`

### Requirement: Photo files in git
Photos SHALL be in git, in `content/photos/` (the photos folder), in the subfolders `recipes/` and `ingredients/`. The photo of a recipe or ingredient is the file whose name without extension is its id and whose extension is `.jpg`, `.jpeg`, `.png` or `.webp` (compared ignoring case); the import turns it into `<id>.webp` (capability `content-import`). A photo is optional, and the YAML files have no `photo` field.

#### Scenario: Recipe with a photo
- **WHEN** `content/recipes/lasagne.yaml` and `content/photos/recipes/lasagne.webp` exist
- **THEN** after the import the recipe has `photo` `lasagne.webp`

#### Scenario: Photo in another format
- **WHEN** `content/recipes/lasagne.yaml` and `content/photos/recipes/lasagne.jpg` exist
- **THEN** after the import the recipe has `photo` `lasagne.webp` and `lasagne.jpg` no longer exists

#### Scenario: Photos are in git
- **WHEN** a photo is added to `content/photos/recipes/`
- **THEN** `git status` lists it as a new file (it is not ignored)

#### Scenario: Existing photos moved
- **WHEN** the repository is checked out
- **THEN** the 3 photos that were in `data/photos/` are tracked under `content/photos/recipes/` or `content/photos/ingredients/`, each a `.webp` of at most 1200 px on the longest side and at most 400 000 bytes, and a first import leaves them unchanged

#### Scenario: Templates name the new place
- **WHEN** the text of the templates and of the ingredient files with a photo comment is read
- **THEN** the photo place they give is `data/photos/recipes/<id>` or `data/photos/ingredients/<id>` and none says to put the photo in `content/photos`

### Requirement: Photo column
After the import the `photo` column SHALL hold the name of the photo file with its extension (`spaghetti.webp`), or null.

#### Scenario: No photo
- **WHEN** an ingredient file has no file with its id in `content/photos/ingredients/`, or `content/photos/` does not exist
- **THEN** its `photo` is null and no error is reported

### Requirement: Photo inbox
A photo not uploaded on the site (capability `site-add-wizard`) SHALL be dropped by the human in the photo inbox, `data/photos/`, in the subfolders `recipes/` and `ingredients/`, as `<id>.<ext>` with `<ext>` `.jpg`, `.jpeg`, `.png` or `.webp` (ignoring case). The inbox is git-ignored and never changed by the import or by the site; the import writes the shrunk photo to `content/photos/` (capability `content-import`).

#### Scenario: Inbox is ignored
- **WHEN** `data/photos/recipes/lasagne.jpg` is created
- **THEN** `git status` does not list it

#### Scenario: No inbox
- **WHEN** the folder `data/photos/` does not exist and the import runs
- **THEN** no error is reported

