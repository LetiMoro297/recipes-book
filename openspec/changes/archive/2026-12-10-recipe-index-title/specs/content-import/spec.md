## ADDED Requirements

### Requirement: Index title checks
The import SHALL report as errors, on the line of the offending field:
- an `index_title` that is not a part of the `title` (compared after trimming both, exactly: same letters, case, accents and spaces); the message names both texts and says to copy the part from the title;
- an index key (see "Recipe index key" in `content-files`) whose first character, with its accent removed, is not a letter `A`–`Z` in either case (a digit, a punctuation mark, a quote, a symbol, a letter with no base letter in `A`–`Z` such as `Œ`); the error is on the `index_title` line when that field is written, otherwise on the `title` line, and the message says the key must start with a letter and that numbers are written in words (`Quattro formaggi`, not `4 formaggi`).

The letter is checked only when the index key is valid text and, when `index_title` is written, it is a part of the title, so one wrong `index_title` gives one error. An empty `index_title`, or one that is not a text, is reported as for any optional text field (see "YAML and field checks").

#### Scenario: Index title not in the title
- **WHEN** a recipe has `title: Pasta aglio e olio` and `index_title: aglio olio`
- **THEN** the import reports one error on the `index_title` line naming `aglio olio` and `Pasta aglio e olio`, and the database is untouched

#### Scenario: Different case or accents
- **WHEN** a recipe has `title: Pasta aglio e olio` and `index_title: Aglio e olio`, and another has `title: Torta al caffè` and `index_title: caffe`
- **THEN** the import reports an error on the `index_title` line of each

#### Scenario: Title starting with a digit
- **WHEN** a recipe has `title: 4 formaggi` and no `index_title`
- **THEN** the import reports an error on the `title` line saying the index key must start with a letter and to write numbers in words

#### Scenario: Index title starting with a digit
- **WHEN** a recipe has `title: Pizza 4 formaggi` and `index_title: 4 formaggi`
- **THEN** the import reports an error on the `index_title` line (and none on the `title` line, though the title would be valid)

#### Scenario: Title fixed by an index title
- **WHEN** a recipe has `title: "«Carbonara» della nonna"` and `index_title: Carbonara`
- **THEN** no error is reported and the index letter is `C`

#### Scenario: Other first characters
- **WHEN** recipes have, with no `index_title`, the titles `"«Carbonara» della nonna"`, `(Quasi) carbonara`, `"'Nduja e patate"`, `Œufs en meurette`
- **THEN** the import reports an error on the `title` line of each

#### Scenario: Numbers in words
- **WHEN** a recipe has `title: Quattro formaggi` and no `index_title`
- **THEN** no error is reported and the index letter is `Q`

#### Scenario: Wrong index title gives one error
- **WHEN** a recipe has `title: Pasta` and `index_title: 4 stagioni`
- **THEN** the import reports exactly one error, on the `index_title` line, saying it is not a part of the title

#### Scenario: Empty index title
- **WHEN** a recipe has `index_title:` with no value, or `index_title: "  "`
- **THEN** the import reports an error on its line saying to remove the field or give it a value

#### Scenario: Existing content imports
- **WHEN** `npm run content:import` runs on the repository's `content/`
- **THEN** it succeeds
