## MODIFIED Requirements

### Requirement: Answers and light checks
`parseAnswer(field, text)` SHALL turn typed text into a value or an Italian error: an `integer` accepts whole numbers only, a `number` accepts a decimal point or comma and refuses fractions such as `1/2`, a `text` is trimmed and a required one is not empty. `checkAnswer` SHALL give an immediate Italian error for a missing required value, a number out of its range or a choice not among the options, and nothing else: the full check is the authority.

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
