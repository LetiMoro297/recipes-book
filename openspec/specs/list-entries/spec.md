# list-entries Specification

## Purpose
Lets who adds or edits content add a missing course, ingredient category, unit or tool from the wizard, without creating duplicates.
## Requirements
### Requirement: Altro on the list questions
The questions whose options come from the courses, categories, units or tools SHALL offer "Altro…" after the options; choosing it SHALL open a text screen asking the new entry's name. No other question SHALL offer it.

#### Scenario: Which questions
- **WHEN** the screens `course`, `tools`, `unit` of a line, `category` of an ingredient and of a new ingredient, `cost` and `allergens` are rendered
- **THEN** all but `cost` and `allergens` offer "Altro…" as the last choice

#### Scenario: Text screen
- **WHEN** "Altro…" is chosen on `course`
- **THEN** the screen asks "Nome della nuova portata?" with one text input, "Precedente" and "Avanti"

### Requirement: Confirming a new entry
"Avanti" on the text screen SHALL return to the question with the entry chosen: selected, or for tools added after those already picked. "Precedente" SHALL return to the question unchanged. A blank name, a name without letters or digits and a name over the text limit SHALL show an Italian error and stay.

#### Scenario: Course
- **WHEN** `contorno` is confirmed on the course screen
- **THEN** the course screen has "Contorno" selected, and after "Avanti" the summary shows "Contorno" as the course

#### Scenario: Tool
- **WHEN** `frusta` is confirmed on the tools screen with "Pentola" picked
- **THEN** the picked list is "Pentola", "Frusta"

#### Scenario: Back and wrong names
- **WHEN** "Precedente" is pressed with `contorno` typed, and "Avanti" with a blank and with `!!!`
- **THEN** the first returns to the course screen with its previous answer and no new option; the others show an error and stay

### Requirement: Cleaned entries
A new entry SHALL have no spaces at its ends and single spaces inside. A course, category or tool SHALL have its first letter upper case, the rest as typed; a unit and its plural SHALL be all lower case.

#### Scenario: Cleaning
- **WHEN** `  frutta   secca ` is added as a category, `pentola a Pressione` as a tool and ` Mazzetto ` as a unit
- **THEN** the entries are "Frutta secca", "Pentola a Pressione" and "mazzetto"

### Requirement: Equal entries are reused
A name equal to an entry of the same list, the draft's new ones included, ignoring case, spaces and accents SHALL choose that entry, unchanged, and add none. A unit's name SHALL also match an entry's plural; a matching name wins over a matching plural.

#### Scenario: Existing entry
- **WHEN** ` PRIMO ` is confirmed as a course with the course "Primo", and `frutta sécca` as a category with "Fruttasecca"
- **THEN** "Primo" and "Fruttasecca" are chosen and no entry is added

#### Scenario: Plural of a unit
- **WHEN** ` Cucchiài ` is confirmed as a unit with `cucchiaio` (plural `cucchiai`) stored, and `mazzetti` after the draft's new unit `mazzetto` with plural `mazzetti`
- **THEN** `cucchiaio` and `mazzetto` are chosen, no unit is added and no plural is asked

#### Scenario: New entry typed twice
- **WHEN** the unit `mazzetto` is added on one line and `Mazzetto` is confirmed on another
- **THEN** both lines have the same unit, listed once among the options

### Requirement: Plural of a new unit
After the name of a unit that is not reused, the wizard SHALL ask its plural on a second text screen. It is optional: "Salta" leaves the unit without one, and "Precedente" returns to the name.

#### Scenario: Plural given
- **WHEN** the unit `mazzetto` with plural ` Mazzetti ` is added to a line with quantity 2 and the ingredient Aglio
- **THEN** the line reads "2 mazzetti Aglio"

#### Scenario: Skipped or reused
- **WHEN** the plural of `noce` is skipped, and `cucchiaio` is confirmed with that unit existing
- **THEN** `noce` has no plural, and no plural is asked for `cucchiaio`

### Requirement: New entries are part of the draft
A new entry SHALL be offered by every later question of its list in the same draft, show by name on the list screen and summary, and survive a reload once its answer is kept. An entry no answer uses SHALL leave the draft. Nothing SHALL be written to the database before the save.

#### Scenario: Category of two new ingredients
- **WHEN** a recipe's first new ingredient gets the new category "Spezie" and the reload is done
- **THEN** the second new ingredient offers "Spezie", the summary names it, and the database has no such category

#### Scenario: Unused entry
- **WHEN** the new course "Contorno" is kept and then changed to "Primo"
- **THEN** the draft has no new entry, and an edit back to its stored answers has no unsaved changes

#### Scenario: Damaged draft
- **WHEN** a stored draft has a new entry without a name, one with a numeric plural and a list that does not exist
- **THEN** they are dropped and the other answers stay

### Requirement: New entries saved with the content
Saving a new or edited recipe or ingredient SHALL write the new entries its answers use in the same batch, all or nothing. New courses and categories SHALL go after the existing ones; units and tools are listed alphabetically.

#### Scenario: Recipe with new entries
- **WHEN** a recipe is saved with a new course, tool, unit with plural, and a new ingredient with a new category
- **THEN** all are in the database, the course and category last, and the recipe page shows the unit's plural and the tool

#### Scenario: Ingredient and edit
- **WHEN** an ingredient with a new category is saved, and an edit of a recipe with a new course
- **THEN** each entry is written, last in its list

#### Scenario: Edited ingredient
- **WHEN** an edit of `aglio` with the new category "Spezie" is saved, and another one from an older version
- **THEN** the first writes "Spezie", last, and `aglio` has it; the second is refused and adds no category

#### Scenario: Refused save
- **WHEN** a save with a new course has an index title not in the title, or is an edit of an older version
- **THEN** it is refused and no course is added

### Requirement: The server does not trust new entries
The server SHALL clean new entries again, reuse the stored entry equal to one of them, and ignore those no answer uses. A malformed one SHALL refuse the save with an Italian error.

#### Scenario: Added by someone else
- **WHEN** a draft with the new course "Contorno" is saved after "Contorno" was added by another save
- **THEN** the recipe has the stored course and there is one "Contorno"

#### Scenario: Hand-built request
- **WHEN** posted drafts have a new course ` primo ` with "Primo" stored, an unused new tool, and a new unit whose name is blank
- **THEN** the first uses the stored course, the second adds no tool, the third is refused

### Requirement: Same id, different name
A new entry whose name differs from every stored one but gives an id already used in its list SHALL be saved with another id; the existing entry SHALL not change.

#### Scenario: Taken id
- **WHEN** the tool "Q b" is added with a tool of id `q-b` named "Q.b."
- **THEN** both exist and the recipe uses "Q b"

