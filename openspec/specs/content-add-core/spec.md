# content-add-core Specification

## Purpose
Defines the core shared by the terminal command and the site wizard for adding a recipe or an ingredient: the draft, the field catalogue, the id from the name, the choices from the database, the YAML text and the check with the import's own rules. It writes nothing.
## Requirements
### Requirement: Draft model
The core SHALL represent a recipe or an ingredient being added as a draft: plain JSON data whose keys are the YAML keys of `docs/content.md` (`prep_minutes`, `index_title`, ...), with every optional field skippable (left undefined or empty). A recipe draft has `lines_grouped` and `steps_grouped` (default false). A draft has no `id` and no photo.

#### Scenario: Empty drafts
- **WHEN** `emptyRecipeDraft()` and `emptyIngredientDraft()` are called
- **THEN** each returns a draft with no value for any field, `lines`/`steps` empty, `lines_grouped` and `steps_grouped` false, and `JSON.parse(JSON.stringify(draft))` equals it

#### Scenario: No id and no photo field
- **WHEN** the keys of a recipe draft and of an ingredient draft are listed
- **THEN** neither `id` nor `photo` is among them

### Requirement: Id from the name
`idFromName(name)` SHALL return the id of a recipe or ingredient from its title or name: accents folded, lowercase, every run of characters other than `a`–`z` and `0`–`9` turned into one hyphen, leading and trailing hyphens removed. The id SHALL NOT be asked for. A name with no such character gives `''`.

#### Scenario: Examples
- **WHEN** the names are `Pasta all'uovo`, `Crème brûlée`, `  Farina 00  `, `Tè (verde)`, `!!!`
- **THEN** the ids are `pasta-all-uovo`, `creme-brulee`, `farina-00`, `te-verde`, `` (empty)

#### Scenario: Draft id
- **WHEN** `draftId` is called on a recipe draft with title `Pasta al limone` and on an ingredient draft with name `Limone`
- **THEN** it returns `pasta-al-limone` and `limone`, recomputed from the current title or name

### Requirement: Field catalogue
The core SHALL expose a declarative catalogue with one entry per field of a recipe, of an ingredient, of an ingredient line and of a step: key (the YAML key), question and hint in Italian, kind (`text`, `longtext`, `integer`, `number`, `choice`, `choices`, `list`), required or optional, and for a choice its options or its source. Both front ends SHALL use it, so questions and order are identical.

#### Scenario: Every file field is in the catalogue
- **WHEN** the keys of `recipeFields`, `ingredientFields`, `lineFields` and `stepFields` are compared with the fields of `content/templates/recipe.yaml` and `ingredient.yaml` and with `docs/content.md`
- **THEN** each field of the files (including `group` and `text`) has exactly one entry, in the order of the templates, `id` and `photo` have none, and the required ones are those the import requires

#### Scenario: Questions are complete
- **WHEN** every entry is read
- **THEN** each has a non-empty question and hint in Italian; a `choice`/`choices` entry has options or a source; an `integer` entry has `min`

#### Scenario: Fixed options
- **WHEN** the options of `cost`, `diet`, `allergens`, `months` and `origin` are read
- **THEN** their values are exactly `costs`, `diets`, `allergens`, 1–12 and `countryCodes` of `content-codes.ts`, each with an Italian label (`labels.ts`)

### Requirement: Answers and light checks
`parseAnswer(field, text)` SHALL turn typed text into a value or an Italian error: an `integer` accepts whole numbers only, a `number` accepts a decimal point or comma and refuses fractions such as `1/2`, a `text` is trimmed and a required one is not empty. `checkAnswer` SHALL give an immediate Italian error for a missing required value, a number out of its range or a choice not among the options, and nothing else: the full check is the authority.

#### Scenario: Numbers
- **WHEN** `quantity` gets `0,5`, `0.5`, `1/2`, `abc`, `0`, and `servings` gets `4`, `2.5`, `0`
- **THEN** the values are 0.5, 0.5, an error, an error, an error, and 4, an error, an error

#### Scenario: Required and optional
- **WHEN** a required text gets `   ` and an optional one gets `   `
- **THEN** the first gives an error and the second a skipped value (`undefined`)

#### Scenario: Same verdict as the import
- **WHEN** `servings`, `prep_minutes`, `cook_minutes`, `difficulty` and `quantity` get values around their limits (`0`, `1`, `5`, `6`, `-1`)
- **THEN** `checkAnswer` accepts a value exactly when the check of the YAML with that value reports no error on that field

### Requirement: Choices from the database
`readChoices(db)` SHALL return the courses, categories, units, tools and ingredients of the database as `{id, name}` (a unit also with its `plural`), reading no file: courses and categories in their file order, the others in Italian alphabetical order of the name. `choicesOf(field, choices)` SHALL give the options of a choice field.

#### Scenario: Read from the database
- **WHEN** the database holds the courses `primo`, `dolce`, units `g`, `cucchiaio` (plural `cucchiai`) and two ingredients, and the content folder is missing
- **THEN** `readChoices` returns them, courses in the order `primo`, `dolce`, the units with the plural of `cucchiaio`, the ingredients alphabetical by name

#### Scenario: Options of a field
- **WHEN** `choicesOf` is called for `course`, `unit` and `ingredient`
- **THEN** it returns the courses, the units and the ingredients of the given `Choices` as `{value, label}`

### Requirement: New ingredients of a recipe
`addNewIngredient(recipe, name)` SHALL register a not-yet-existing ingredient in the recipe draft and return its id (from the name). `pendingIngredients(recipe, existingIds, ingredients)` SHALL return `{id, name}` of the registered ingredients used by a line that do not exist and have no draft yet, in order of first use.

#### Scenario: Pending after the recipe
- **WHEN** a recipe has lines for `pasta` (existing), `peperoncino` and `aglio-nero` (both registered, new)
- **THEN** `pendingIngredients` returns `peperoncino` then `aglio-nero`, with their names

#### Scenario: Created one at a time
- **WHEN** the draft of `peperoncino` is passed in `ingredients`
- **THEN** only `aglio-nero` is still pending

#### Scenario: Name of an existing ingredient
- **WHEN** `addNewIngredient` is called with the name `Pasta` and `pasta` exists
- **THEN** it returns `pasta` and the ingredient is never pending

#### Scenario: Unused or unregistered
- **WHEN** a registered ingredient is used by no line, or a line uses an id that is neither existing nor registered
- **THEN** the first is not pending and the second is not pending (the check reports it as an unknown ingredient)

### Requirement: Recipe YAML
`recipeToYaml(draft)` SHALL write the recipe file text: the fields in the order of the template, texts trimmed, skipped optional fields not written, lines as `ingredient`, `quantity`, `unit`, `note`, `group`, steps as plain texts or, when `steps_grouped`, as `group` and `text`, `group` written on lines only when `lines_grouped`. The text SHALL parse, with the import's reader, to the draft's values.

#### Scenario: Exact text
- **WHEN** the draft has title `Pasta al limone`, description `Un primo veloce.`, servings 2, prep_minutes 10, difficulty 1, course `primo`, tools `pentola`, a line `pasta` 200 `g`, a line `limone` and a step `Cuocere la pasta.`
- **THEN** the text is exactly: `title: Pasta al limone`, `description: Un primo veloce.`, `servings: 2`, `prep_minutes: 10`, `difficulty: 1`, `course: primo`, `tools: [pentola]`, `ingredients:`, `  - ingredient: pasta`, `    quantity: 200`, `    unit: g`, `  - ingredient: limone`, `steps:`, `  - Cuocere la pasta.`, each on its own line, with a final newline

#### Scenario: Awkward texts
- **WHEN** a note is `Si conserva: due giorni`, a title is `"Quattro" formaggi`, a step is `- da fare` and another is `yes`
- **THEN** the written text is quoted as needed and parsing it gives the same texts

#### Scenario: Groups
- **WHEN** `lines_grouped` is true and every line has a group, `steps_grouped` is false and steps carry groups
- **THEN** every line is written with its `group` and every step as a plain text, without group

#### Scenario: Group missing when grouped
- **WHEN** `steps_grouped` is true and one step has no group
- **THEN** that step is written without `group`, and the check reports the import's "needs a group" error

#### Scenario: Optional values
- **WHEN** `cook_minutes` is 0 and `source` is `   `
- **THEN** `cook_minutes: 0` is written and `source` is not

### Requirement: Ingredient YAML
`ingredientToYaml(draft)` SHALL write the ingredient file text: `name`, `category`, `cost`, `diet`, then the optional `description`, `months`, `origin`, `allergens` that have a value, lists as `[a, b]`, in the order written. The text SHALL parse to the draft's values.

#### Scenario: Exact text
- **WHEN** the draft has name `Limone`, category `frutta`, cost `low`, diet `vegan`, months 11 and 12, origin `IT`, allergens none
- **THEN** the text is exactly `name: Limone`, `category: frutta`, `cost: low`, `diet: vegan`, `months: [11, 12]`, `origin: [IT]`, each on its own line, with a final newline

### Requirement: Check with the import rules
`checkAddition({recipe?, ingredients}, existing)` SHALL write the YAML of the drafts, add it to the existing content and run the existing `validate` on it, reporting its errors with no rule of its own about the file contents. An error on a new file carries the file's kind and id, its line and the top-level YAML key of that line as `field`; errors on other files go in `contentErrors`. The result is `ok` only with neither.

#### Scenario: Valid recipe
- **WHEN** a complete recipe draft uses only existing ingredients, units, tools and a course
- **THEN** the result is `ok` with one file, `<contentPath>/recipes/<id>.yaml`, whose text is `recipeToYaml(draft)`

#### Scenario: Same errors as the import
- **WHEN** the draft has `course: primi` (unknown), a line with a `unit` and no `quantity`, and `index_title` not part of the title
- **THEN** the result has exactly the errors the import reports for that file (same lines and messages), each with its `field` (`course`, `ingredients`, `index_title`)

#### Scenario: Name already used
- **WHEN** an ingredient draft has the name `LIMONE` and an ingredient `Limone` exists under another id
- **THEN** the result is not `ok`, with the import's "name repeats the name of" error on the new file

#### Scenario: Broken existing content
- **WHEN** an existing file has an error and the draft is valid
- **THEN** the result is not `ok`, `errors` is empty and `contentErrors` holds the error of the existing file

### Requirement: Recipe and new ingredients together
The check SHALL validate a recipe and its new ingredients in one run, so that a line referring to a new ingredient is valid. A pending ingredient with no draft yet SHALL be accepted as an incomplete placeholder: the result is `ok` when nothing else is wrong and lists it in `pending`; `files` has only the given drafts, the ingredients first, then the recipe.

#### Scenario: Recipe with its new ingredients
- **WHEN** a recipe uses the new `peperoncino` and its ingredient draft is given
- **THEN** the result is `ok`, `pending` is empty and `files` is `ingredients/peperoncino.yaml` then `recipes/<id>.yaml`

#### Scenario: Recipe first
- **WHEN** the recipe uses the new `peperoncino` and no ingredient draft is given
- **THEN** the result is `ok` when the recipe is otherwise valid, `pending` is `peperoncino`, `files` has only the recipe, and no error mentions `peperoncino`

#### Scenario: Unknown ingredient
- **WHEN** a line uses `peperoncino`, which is neither existing nor registered as new
- **THEN** the result has the import's unknown-ingredient error on that line, `field` `ingredients`

#### Scenario: Invalid new ingredient
- **WHEN** the draft of the new ingredient has an unknown `category`
- **THEN** the result is not `ok`, the error has the target ingredient and `field` `category`

### Requirement: Existing ids are never overwritten
The check SHALL report as an error, in Italian, a draft whose id is empty or already used by a recipe or an ingredient of the existing content, or by another draft of the same addition. Nothing is renamed and no existing file is a candidate for editing.

#### Scenario: Existing recipe
- **WHEN** a recipe draft has the title `Pasta aglio olio` and `pasta-aglio-olio` exists
- **THEN** the result is not `ok` and the error names the id, with target `recipe`

#### Scenario: Existing ingredient and empty id
- **WHEN** an ingredient draft has the name `Aglio` and `aglio` exists, and another has the name `!!!`
- **THEN** each gives its own error, and neither is given to the import's validation

### Requirement: Existing content read
`readExisting(contentPath)` SHALL read the existing content from the files as the import does, with the photo folders left out, and the check SHALL take it as a parameter; no other function of the core reads files.

#### Scenario: Photos are not the core's business
- **WHEN** the content folder has a recipe with a photo problem and a valid draft is checked
- **THEN** the result is `ok`

### Requirement: The core writes nothing
No function of the core SHALL create, change or delete a file, nor write the database.

#### Scenario: Content folder unchanged
- **WHEN** `checkAddition` runs, ok or not, on a temporary content folder
- **THEN** the files of the folder and of `data/photos/` are the same before and after, and the database is unchanged

### Requirement: Recipe title casing
The core SHALL give, for a trimmed recipe title, the kept title (its first letter upper case, the rest as typed) and a suggested title (the same with every other letter lower case). The first letter is the first letter of any alphabet, whatever precedes it (quote, apostrophe, bracket, digit). The suggestion SHALL exist only when it differs from the kept title. Ids are not affected by casing.

#### Scenario: Initial capitalised, no suggestion
- **WHEN** the title is `torta al limone`, `Torta al limone` or `éclair al caffè`
- **THEN** the kept titles are "Torta al limone", "Torta al limone" and "Éclair al caffè", with no suggestion

#### Scenario: Title not starting with a letter
- **WHEN** the title is `"Quattro" formaggi`, `"quattro" formaggi`, `'ndujata`, `(quasi) tiramisù`, `4 formaggi` or `4 Formaggi`
- **THEN** the kept titles are `"Quattro" formaggi`, `"Quattro" formaggi`, `'Ndujata`, `(Quasi) tiramisù`, `4 Formaggi` and `4 Formaggi`, with no suggestion

#### Scenario: Words with a capital or all caps
- **WHEN** the title is `torta Sacher`, `Torta al Cioccolato`, `TORTA AL LIMONE` or `Pasta all'Amatriciana`
- **THEN** the kept titles are "Torta Sacher", "Torta al Cioccolato", "TORTA AL LIMONE" and "Pasta all'Amatriciana", and the suggestions "Torta sacher", "Torta al cioccolato", "Torta al limone" and "Pasta all'amatriciana"

