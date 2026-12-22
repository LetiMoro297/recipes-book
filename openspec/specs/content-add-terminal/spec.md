# content-add-terminal Specification

## Purpose
Defines `npm run content:add`, the terminal front end for adding a recipe or an ingredient: it asks the core's questions one at a time, shows the errors at once, creates the missing ingredients after the recipe, prints a summary and, once confirmed, calls `save`. It writes no file itself and handles no photo.
## Requirements
### Requirement: Command and entry
`npm run content:add` SHALL start the guided command: a thin `scripts/add-content.ts` that opens the database, applies the migrations and runs the flow, whose first step imports the content so the database matches the files. If the import fails it SHALL print the import's errors and exit with code 1 before asking anything. The flow SHALL be driven through an input/output interface, so it runs without a terminal.

#### Scenario: Command exists
- **WHEN** `package.json` is read
- **THEN** `content:add` runs `node scripts/add-content.ts`, and no dependency was added

#### Scenario: Broken content
- **WHEN** the content folder has an invalid file and the command starts
- **THEN** the import's errors are printed on the standard error, no question is asked and the exit code is 1

#### Scenario: End of input
- **WHEN** the input ends (Ctrl+D) while a question is open
- **THEN** it prints that nothing was written, no file is created and the code is 1

### Requirement: Choose what to add
The command SHALL first ask whether to add a recipe or an ingredient (an ingredient can be added alone) and ask again until the answer is one of the two.

#### Scenario: Wrong choice
- **WHEN** the answer is `x`, then `2`
- **THEN** the first is refused with a message and the question is repeated; `2` starts the ingredient questions

### Requirement: Questions from the core
For every field the command SHALL print the Italian question and hint of the core's catalogue, in the catalogue's order, and let an optional field be skipped with an empty answer. A wrong answer, by `parseAnswer` and `checkAnswer` with the options of the field, SHALL be reported at once with the core's message and the same question asked again.

#### Scenario: Ingredient asked in order
- **WHEN** an ingredient is added with all fields answered
- **THEN** the questions are those of `ingredientFields` in order, each printed with its hint, and the draft has the typed values

#### Scenario: Wrong answers
- **WHEN** `servings` gets `abc`, `0` and then `4`
- **THEN** the first two print the core's Italian errors and ask again; the third is accepted

#### Scenario: Required and optional
- **WHEN** a required field gets an empty answer and an optional one gets an empty answer
- **THEN** the first is asked again, the second is skipped

### Requirement: Choosing among the existing options
For a field with options the command SHALL accept a number of the printed list, the exact value or label (case-insensitive) or a part of a label matching one option; `choices` fields take several separated by commas. Options come from `readChoices(db)` (the database) and the core's fixed ones; the command SHALL NOT offer to add a unit, tool, course or category. A list over 20 options is not printed: the person types part of the name.

#### Scenario: Several ways to choose
- **WHEN** `course` gets `1`, `Primo`, `prim` in three runs, and `tools` gets `1,2`
- **THEN** the first three give the same course and `tools` has two ids, in the typed order

#### Scenario: Unknown option
- **WHEN** `unit` gets `zzz`
- **THEN** the core's "non è tra le scelte possibili" error is printed and it is asked again

### Requirement: Recipe lists and groups
The command SHALL ask upfront whether the ingredients and the steps have groups, then ask lines and steps as loops with at least one each. The group question is asked only for a grouped list and is then required. The unit question SHALL be skipped when the quantity was skipped.

#### Scenario: Grouped steps
- **WHEN** the person answers yes for the steps and no for the ingredients, and gives two steps
- **THEN** each step asks its group, which cannot be skipped, no line asks it, and `steps_grouped` is true

#### Scenario: Quantity skipped
- **WHEN** a line's quantity is skipped
- **THEN** its unit is not asked and the line has neither

#### Scenario: At least one
- **WHEN** the first line's ingredient gets an empty answer, then a valid one, and "another ingredient?" is answered no
- **THEN** the empty answer is refused and the recipe has exactly one line

### Requirement: New ingredients after the recipe
A line whose ingredient matches no existing one SHALL offer to create it; on yes the command SHALL register it with `addNewIngredient`. After the whole recipe is written, it SHALL ask the questions of each pending ingredient (`pendingIngredients`), one at a time in order, without asking its name again.

#### Scenario: One new ingredient
- **WHEN** a line says `peperoncino`, no such ingredient exists, the person confirms, and the recipe is completed
- **THEN** the recipe questions finish first, then the ingredient questions of `peperoncino` are asked, then the summary shows `ingredients/peperoncino.yaml` before `recipes/<id>.yaml`

#### Scenario: Refused as new
- **WHEN** the person does not confirm the new ingredient
- **THEN** the line's ingredient is asked again

### Requirement: Errors before writing
After the recipe and after each new ingredient the command SHALL run `checkAddition`, print its errors (the import's messages as they are), and for each error whose `field` is in the catalogue ask that question again (the whole list for a list field) until the check is `ok`. An error without such a field, or any `contentErrors`, SHALL end the command with nothing written.

#### Scenario: Error asked again
- **WHEN** the recipe's `index_title` is not a part of the title
- **THEN** the import's message is printed, the `index_title` question is asked again, and the corrected value passes the check

#### Scenario: Existing id
- **WHEN** the title gives an id already used
- **THEN** the core's Italian error is printed and the `title` question is asked again

#### Scenario: Unfixable
- **WHEN** the check has an error with no catalogue field
- **THEN** the command prints it, says nothing was written and the code is 1

### Requirement: Summary and confirmation
Before saving the command SHALL print a summary of the files to write (path and YAML text, ingredients first, recipe last) and ask for confirmation. Nothing is written until the person confirms; any answer other than yes ends with nothing written and code 0.

#### Scenario: Declined
- **WHEN** the person answers `n` to the confirmation
- **THEN** the content folder and the database are unchanged and it says nothing was written

#### Scenario: Nothing before the confirmation
- **WHEN** the flow is stopped at the confirmation
- **THEN** the content folder has the same files as at the start

### Requirement: Save and final message
On confirmation the command SHALL call `save` and nothing else that writes. On success it SHALL print the saved files, for each the folder where to drop its photo (`photoFolder`, file `<id>.<ext>`), and that the files are not committed. On failure it SHALL print `save`'s message and its import errors, exit with code 1, and leave the content as before.

#### Scenario: Recipe with a new ingredient saved
- **WHEN** a recipe and the new ingredient `peperoncino` are confirmed on a temporary content folder and database
- **THEN** both files exist with exactly the text of the summary, the database holds them, and the message names `<inbox>/ingredients` and `<inbox>/recipes`, the missing photos and that nothing is committed; the code is 0

#### Scenario: Save fails
- **WHEN** a file with the id appears between the summary and the confirmation
- **THEN** `save`'s Italian message is printed, the hand-made file is untouched, no file of this run remains and the code is 1

### Requirement: One write seam
The command's modules SHALL NOT write files or the database: only `save` does. They SHALL import no file-system module.

#### Scenario: No file-system import
- **WHEN** the sources of `terminal.ts` and `terminal-io.ts` are read
- **THEN** neither imports `node:fs` or `node:fs/promises`

### Requirement: Title casing confirmation
Every time the `title` question of a recipe gets a valid answer, also when asked again after an error, the command SHALL capitalise its first letter. When the core suggests a lower case title, it SHALL ask `Scrivere «<suggested>» invece di «<kept>»? (s/n)`: yes takes the suggestion, no the kept title. Other questions, ingredient names included, are unchanged.

#### Scenario: Suggestion accepted
- **WHEN** `title` gets `torta al Cioccolato` and the confirmation `s`
- **THEN** the question is `Scrivere «Torta al cioccolato» invece di «Torta al Cioccolato»? (s/n)` and the draft's title is "Torta al cioccolato"

#### Scenario: Proper name kept
- **WHEN** `title` gets `torta Sacher` and the confirmation `n`
- **THEN** the draft's title is "Torta Sacher"

#### Scenario: Nothing to confirm
- **WHEN** `title` gets `torta al limone`
- **THEN** no confirmation is asked, the next question follows and the draft's title is "Torta al limone"

#### Scenario: Title asked again
- **WHEN** the check refuses the title because its id exists, and the new answer is `torta Bis` with the confirmation `s`
- **THEN** the draft's title is "Torta bis"

