## MODIFIED Requirements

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
