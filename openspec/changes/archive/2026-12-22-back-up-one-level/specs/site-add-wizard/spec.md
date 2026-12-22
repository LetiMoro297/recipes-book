## MODIFIED Requirements

### Requirement: Back keeps the answers
"Precedente" SHALL always move to the previous screen. The answer typed on the screen being left is kept when valid and dropped when wrong (the earlier value stays); the previous screen shows its answer.

#### Scenario: Back with a valid and with a wrong answer
- **WHEN** `submit` is called back for `servings` with `6` on a draft with `servings: 4`, and then called back with `abc` on the draft it returned
- **THEN** the first result has no error and `servings: 6`; the second has no error and keeps `servings: 6`; neither refuses the move

#### Scenario: Back and forward (manual)
- **WHEN** three screens are answered, "Precedente" is pressed twice and "Avanti" twice
- **THEN** each screen shows the answer given; the browser's Back moves between the same screens; manual step in `docs/manual-steps.md`

### Requirement: Entry screens
Adding or editing an entry SHALL be a run of `field` screens, one per field of the entry in the catalogue's order (`lineFields`, `stepFields`), with the core's question and hint, the buttons and errors of the shell, no progress bar, and above the question a line naming the entry ("Ingrediente 2", "Passaggio 1"). "Avanti" after the last field and "Precedente" on the first SHALL return to the list screen. Every move SHALL store the answer, so an entry exists from its first answer.

#### Scenario: A line, field by field
- **WHEN** `submit` is called next for `ingredient` with `aglio`, then `quantity` with `2`, `unit` with `spicchio`, `note` with a blank, on the entry 1 of a draft with `lines_grouped: false`, the known ingredient `aglio` and the unit `spicchio`
- **THEN** the draft ends with `ingredients: [{ingredient: 'aglio', quantity: 2, unit: 'spicchio'}]`, and `entryStep` gives `quantity`, `unit`, `note`, then the list screen

#### Scenario: A screen of an entry
- **WHEN** the field `quantity` of entry 2 of the ingredients is rendered
- **THEN** the `h1` is "Quanto?", the hint is the catalogue's, the line above reads "Ingrediente 2", there is no progress line, the input is `type="text"` with `inputmode="decimal"`, and the buttons are "Precedente" and "Salta"

#### Scenario: Back keeps a valid answer
- **WHEN** `submit` is called back for `quantity` of entry 1 with `3` on a line `{ingredient: 'aglio', quantity: 2}`, then back for `note` with a blank
- **THEN** the line has `quantity: 3`, and neither call refuses the move

#### Scenario: Abandoning a new entry
- **WHEN** `submit` is called back for the first field of entry 3 of a list with two entries, with a blank input
- **THEN** the draft is unchanged: no third entry exists

#### Scenario: A wrong answer blocks next
- **WHEN** `submit` is called next for `quantity` with `1/2`
- **THEN** the error is "Scrivi un numero maggiore di 0, con il punto o la virgola (0,5, non 1/2)." and the draft is unchanged

#### Scenario: Clicking through (manual)
- **WHEN** a line and a step are written through their screens, then "Precedente" and "Avanti" are used inside an entry, and the browser's Back
- **THEN** each screen shows the answer given, and Back moves between the same screens; manual step in `docs/manual-steps.md`
