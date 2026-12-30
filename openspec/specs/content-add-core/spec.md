# content-add-core Specification

## Purpose
Defines the core of adding a recipe or an ingredient: the draft, the field catalogue, the id from the name, the choices from the database, the YAML text and the check of an addition against the database. It writes nothing.
## Requirements
### Requirement: Draft model
The core SHALL represent a recipe or an ingredient being added as a draft: plain JSON data whose keys are the YAML keys of `docs/content.md` (`prep_minutes`, `index_title`, ...), plus `new_entries` for list entries not yet stored, with every optional field skippable (left undefined or empty). A recipe draft has `lines_grouped` and `steps_grouped` (default false). A draft has no `id` and no photo.

#### Scenario: Empty drafts
- **WHEN** `emptyRecipeDraft()` and `emptyIngredientDraft()` are called
- **THEN** each returns a draft with no value for any field, `lines`/`steps` empty, `lines_grouped` and `steps_grouped` false, and `JSON.parse(JSON.stringify(draft))` equals it

#### Scenario: No id and no photo field
- **WHEN** the keys of a recipe draft and of an ingredient draft are listed
- **THEN** neither `id` nor `photo` is among them

#### Scenario: Draft with a new entry
- **WHEN** an ingredient draft has a new category
- **THEN** it holds it in `new_entries` and `JSON.parse(JSON.stringify(draft))` equals it

### Requirement: Id from the name
`idFromName(name)` SHALL return the id of a recipe or ingredient from its title or name: accents folded, lowercase, every run of characters other than `a`–`z` and `0`–`9` turned into one hyphen, leading and trailing hyphens removed. The id SHALL NOT be asked for. A name with no such character gives `''`.

#### Scenario: Examples
- **WHEN** the names are `Pasta all'uovo`, `Crème brûlée`, `  Farina 00  `, `Tè (verde)`, `!!!`
- **THEN** the ids are `pasta-all-uovo`, `creme-brulee`, `farina-00`, `te-verde`, `` (empty)

#### Scenario: Draft id
- **WHEN** `draftId` is called on a recipe draft with title `Pasta al limone` and on an ingredient draft with name `Limone`
- **THEN** it returns `pasta-al-limone` and `limone`, recomputed from the current title or name

### Requirement: Field catalogue
The core SHALL expose a declarative catalogue with one entry per field of a recipe, an ingredient, an ingredient line and a step: YAML key, Italian question and hint, kind (`text`, `longtext`, `integer`, `number`, `choice`, `choices`, `list`), required or optional, and for a choice its options or source. Both front ends SHALL use it, so questions and order are identical.

#### Scenario: Every file field is in the catalogue
- **WHEN** the keys of `recipeFields`, `ingredientFields`, `lineFields` and `stepFields` are compared with the fields of `content/templates/recipe.yaml` and `ingredient.yaml`
- **THEN** each field of the files (including `group` and `text`) has exactly one entry, in the order of the templates, `id` and `photo` have none, and the required ones are those the import requires, plus `allergens`

#### Scenario: Questions are complete
- **WHEN** every entry is read
- **THEN** each has a non-empty question and hint in Italian; a `choice`/`choices` entry has options or a source; an `integer` entry has `min`

#### Scenario: Fixed options
- **WHEN** the options of `cost`, `diet`, `allergens`, `months` and `origin` are read
- **THEN** their values are exactly `costs`, `diets`, `none` followed by `allergens`, 1–12 and `countryCodes` of `content-codes.ts`, each with an Italian label (`labels.ts`)

### Requirement: Answers and light checks
`parseAnswer(field, text)` SHALL turn typed text into a value or an Italian error: an `integer` takes whole numbers only, a `number` a decimal point or comma but no fraction such as `1/2`, a `text` is trimmed and a required one not empty. `checkAnswer` SHALL give an immediate Italian error for a missing required value, a number out of range, a choice not among the options, an exclusive choice with others or a new entry's name without letters or digits; the full check is the authority.

#### Scenario: Numbers
- **WHEN** `quantity` gets `0,5`, `0.5`, `1/2`, `abc`, `0`, and `servings` gets `4`, `2.5`, `0`
- **THEN** the values are 0.5, 0.5, an error, an error, an error, and 4, an error, an error

#### Scenario: Required and optional
- **WHEN** a required text gets `   ` and an optional one gets `   `
- **THEN** the first gives an error and the second a skipped value (`undefined`)

#### Scenario: Upper limits
- **WHEN** `checkAnswer` gets 30, 31 and 1e20 for `servings`, and 2880 and 2881 for `prep_minutes` and for `cook_minutes`
- **THEN** 30 and 2880 are accepted; the others give "Scrivi un numero intero da 1 a 30." for `servings` and "Scrivi un numero intero da 0 a 2880." for the times

#### Scenario: Same verdict as the import
- **WHEN** `servings`, `prep_minutes`, `cook_minutes`, `difficulty` and `quantity` get values around their limits (`-1`, `0`, `1`, `5`, `6`, `30`, `31`, `2880`, `2881`)
- **THEN** `checkAnswer` accepts a value exactly when the check of the YAML with that value reports no error on that field

#### Scenario: Name of a new entry
- **WHEN** `checkAnswer` gets `!!!` for the name of a new entry
- **THEN** it gives an Italian error

### Requirement: Choices from the database
`readChoices(db)` SHALL return the courses, categories, units, tools and ingredients of the database, deleted ingredients aside, as `{id, name}` (a unit also with its `plural`), reading no file: courses and categories in their stored order (position, then id), the others in Italian alphabetical order of the name. `choicesOf(field, choices)` SHALL give the options of a choice field.

#### Scenario: Read from the database
- **WHEN** the database holds the courses `primo`, `dolce`, units `g`, `cucchiaio` (plural `cucchiai`) and two ingredients, and the content folder is missing
- **THEN** `readChoices` returns them, courses in the order `primo`, `dolce`, the units with the plural of `cucchiaio`, the ingredients alphabetical by name

#### Scenario: Stored order
- **WHEN** the courses `primo` and `dolce` have positions 5 and 2, and `antipasto` and `contorno` both have position 3
- **THEN** `readChoices` returns `dolce`, `antipasto`, `contorno`, `primo`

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
- **THEN** the first is not pending and the second is not pending (the draft parser reports it as an unknown ingredient)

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
- **THEN** that step is written without `group`, and the import's validation of the text reports its "needs a group" error

#### Scenario: Optional values
- **WHEN** `cook_minutes` is 0 and `source` is `   `
- **THEN** `cook_minutes: 0` is written and `source` is not

### Requirement: Ingredient YAML
`ingredientToYaml(draft)` SHALL write the ingredient file text: `name`, `category`, `cost`, `diet`, then the optional `description`, `months`, `origin`, `allergens` that have a value, lists as `[a, b]`, in the order written. The text SHALL parse to the draft's values.

#### Scenario: Exact text
- **WHEN** the draft has name `Limone`, category `frutta`, cost `low`, diet `vegan`, months 11 and 12, origin `IT` and no `allergens` answered
- **THEN** the text is exactly `name: Limone`, `category: frutta`, `cost: low`, `diet: vegan`, `months: [11, 12]`, `origin: [IT]`, each on its own line, with a final newline

### Requirement: Existing ids are never overwritten
The check of an addition SHALL report as an error, in Italian, a draft whose id is empty or already used by a recipe or an ingredient of the database, deleted ones included, or by another draft of the same addition. Nothing is renamed, and adding never edits an existing item, except that an ingredient named as a deleted one restores it (capability `ingredient-delete`). In an edit this holds for the new ingredients, not for the recipe or ingredient edited.

#### Scenario: Existing recipe
- **WHEN** a recipe draft has the title `Pasta aglio olio` and `pasta-aglio-olio` exists
- **THEN** the check refuses it with `L'id "pasta-aglio-olio" esiste già: scegli un altro nome.`, linked to the title

#### Scenario: Existing ingredient and empty id
- **WHEN** an ingredient draft has the name `Aglio` and `aglio` exists, and another has the name `!!!`
- **THEN** each gives its own error, linked to the name

#### Scenario: Recipe and ingredient with the same id
- **WHEN** a recipe `Pesto` is checked and only an ingredient `pesto` exists
- **THEN** there is no error about the id

#### Scenario: Deleted ingredient named again
- **WHEN** an ingredient draft has the name `Aglio` and `aglio` is deleted
- **THEN** there is no error and its row has the id `aglio`

### Requirement: The core writes nothing
The draft, the catalogue, the parsers and the check of an addition SHALL write no file and no row of the database: only the save does (capability `content-add-save`).

#### Scenario: Content folder unchanged
- **WHEN** an addition is checked, with errors or without
- **THEN** the database and the content folder are unchanged, and no file is created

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

### Requirement: Rules of the full check
An addition whose answers are valid one by one SHALL also be refused, in Italian and with the field to correct, when: an ingredient's name is used by another ingredient, ignoring case; the index title is not a part of the title; the index key does not start with a letter; tools, months, origins or allergens repeat a value. The verdict SHALL be the import's for the same content, except that an ingredient restoring a deleted one is accepted.

#### Scenario: Name already used
- **WHEN** the ingredient `LIMONE` is checked and an ingredient `Limone` exists under the id `agrume`
- **THEN** it is refused, with an error on the name

#### Scenario: Index title
- **WHEN** recipes titled `Pasta al limone` with the index title `Limone`, `4 formaggi` with none, and `4 formaggi` with the index title `formaggi` are checked
- **THEN** the first has an error on `index_title`, the second on `title`, and the third none

#### Scenario: Repeated values
- **WHEN** a recipe has the tools `forno`, `forno`, and an ingredient the months 1, 1
- **THEN** each is refused, with an error on `tools` and on `months`

#### Scenario: Same verdict as the import
- **WHEN** the valid and wrong drafts of these scenarios are checked, and their YAML is validated by the import beside the same existing content
- **THEN** the check accepts a draft exactly when the import reports no error

### Requirement: Recipe checked with its new ingredients
A recipe and the ingredients it creates SHALL be checked together, and all their errors reported at once. An error on an answer of a new ingredient SHALL name its entry in the list of new ingredients.

#### Scenario: Errors in both
- **WHEN** a recipe has an index title that is not in its title and its second new ingredient repeats an allergen
- **THEN** there are two errors, one on `index_title` and one on `new_ingredients`, entry 2, field `allergens`

### Requirement: Blank texts are missing answers
The parsers of untrusted drafts SHALL trim every text and treat one of only spaces as not answered.

#### Scenario: Required and optional
- **WHEN** a recipe is posted with the description `   `, and another with the source `   `
- **THEN** the first is refused with "Questa risposta è obbligatoria." on `description`, and the second is saved without a source

### Requirement: Inventor and link questions
In the recipe catalogue, `source` SHALL ask "Chi l'ha ideata?" with the hint "Una persona, un libro o un sito.", followed by `link`, which SHALL ask "Link alla ricetta su un altro sito?" with the hint "L'indirizzo della pagina, che inizia con https:// o http://.". Both SHALL be optional `text` fields.

#### Scenario: Catalogue order
- **WHEN** `recipeFields` is read
- **THEN** the keys `course`, `source`, `link`, `notes` follow one another, `source` and `link` optional with these questions and hints

#### Scenario: Link written
- **WHEN** the YAML of a recipe draft with `link: 'https://example.com/pasta'` is produced, and of one with a blank `link`
- **THEN** the first has `link` with that value and the second has no `link`

### Requirement: Web address check
A link SHALL be accepted only when, once trimmed, it is an absolute `http` or `https` address with a host and without spaces; otherwise the error is "Scrivi un indirizzo che inizia con https:// o http://.". The answer check, the check of a stored or posted draft and the import SHALL use the same rule.

#### Scenario: Accepted
- **WHEN** `parseAnswer` reads `  https://www.example.com/ricette/pasta?porzioni=4  ` and `http://example.com` for `link`
- **THEN** both are accepted, trimmed

#### Scenario: Refused
- **WHEN** `parseAnswer` reads `example.com`, `javascript:alert(1)`, `mailto:a@example.com`, `https://` and `https://example.com/a b`
- **THEN** each gives the error above

#### Scenario: Posted draft
- **WHEN** a recipe is posted with `link: 'javascript:alert(1)'`
- **THEN** it is refused with that error on `link` and nothing is written

### Requirement: Allergens are a required answer
An ingredient added from the site, alone or inside a recipe, SHALL answer "Allergeni?" with one or more allergens or with `none` ("Nessuno") alone. No answer is the error of a required field; `none` together with an allergen is an error. The check of an addition SHALL refuse the mix like the import does.

#### Scenario: Light check
- **WHEN** `checkAnswer` gets for `allergens` nothing, `[]`, `['none']`, `['milk']` and `['none', 'milk']`
- **THEN** the first two give "Questa risposta è obbligatoria.", the next two no error, and the last "\"Nessuno\" non si può scegliere insieme ad altri."

#### Scenario: Server refuses a missing answer
- **WHEN** the save action receives an ingredient, alone or new in a recipe, without `allergens`
- **THEN** it refuses with an error on `allergens` of that ingredient and writes nothing

### Requirement: Ingredient names are not confusable
The check of an addition SHALL also refuse a new ingredient whose id is the id of the name of an existing ingredient, with the error of an existing name, so that a typed name never means two ingredients. A deleted ingredient named so is restored instead (capability `ingredient-delete`).

#### Scenario: Name of a renamed ingredient
- **WHEN** the ingredient with id `pane` is named "Caffè" and a new ingredient "Caffe" is checked, alone or in a recipe
- **THEN** it is refused with `Esiste già un ingrediente di nome "Caffe": scegli un altro nome.`

