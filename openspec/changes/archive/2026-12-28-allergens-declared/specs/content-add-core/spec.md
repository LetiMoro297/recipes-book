## MODIFIED Requirements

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
`parseAnswer(field, text)` SHALL turn typed text into a value or an Italian error: an `integer` accepts whole numbers only, a `number` accepts a decimal point or comma and refuses fractions such as `1/2`, a `text` is trimmed and a required one is not empty. `checkAnswer` SHALL give an immediate Italian error for a missing required value, a number out of its range, a choice not among the options or an exclusive choice with others, and nothing else: the full check is the authority.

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

### Requirement: Ingredient YAML
`ingredientToYaml(draft)` SHALL write the ingredient file text: `name`, `category`, `cost`, `diet`, then the optional `description`, `months`, `origin`, `allergens` that have a value, lists as `[a, b]`, in the order written. The text SHALL parse to the draft's values.

#### Scenario: Exact text
- **WHEN** the draft has name `Limone`, category `frutta`, cost `low`, diet `vegan`, months 11 and 12, origin `IT` and no `allergens` answered
- **THEN** the text is exactly `name: Limone`, `category: frutta`, `cost: low`, `diet: vegan`, `months: [11, 12]`, `origin: [IT]`, each on its own line, with a final newline

## ADDED Requirements

### Requirement: Allergens are a required answer
An ingredient added from the site, alone or inside a recipe, SHALL answer "Allergeni?" with one or more allergens or with `none` ("Nessuno") alone. No answer is the error of a required field; `none` together with an allergen is an error. The check of an addition SHALL refuse the mix like the import does.

#### Scenario: Light check
- **WHEN** `checkAnswer` gets for `allergens` nothing, `[]`, `['none']`, `['milk']` and `['none', 'milk']`
- **THEN** the first two give "Questa risposta è obbligatoria.", the next two no error, and the last "\"Nessuno\" non si può scegliere insieme ad altri."

#### Scenario: Server refuses a missing answer
- **WHEN** the save action receives an ingredient, alone or new in a recipe, without `allergens`
- **THEN** it refuses with an error on `allergens` of that ingredient and writes nothing
