## ADDED Requirements

### Requirement: Paths of the entries of a list
The site SHALL serve the entry screens of a recipe's lists at `/aggiungi/ricetta/<list>/<number>/<field>`, with `<list>` `ingredients` or `steps`, `<number>` the entry's position counted from 1, and `<field>` a field of the entry. The path SHALL be built only through `addEntryPath(kind, list, number, field)` of `src/lib/urls.ts`, and the number in a route SHALL be matched by the matcher `entryNumber`, which accepts a positive whole number of up to three digits without a leading zero.

#### Scenario: Path built
- **WHEN** `addEntryPath('recipe', 'ingredients', 2, 'quantity')` and `addEntryPath('recipe', 'steps', 1, 'text')` are called
- **THEN** they are `/aggiungi/ricetta/ingredients/2/quantity` and `/aggiungi/ricetta/steps/1/text`

#### Scenario: Number matcher
- **WHEN** the route matcher `entryNumber` is given `1`, `12`, `999`, `0`, `01`, `1000`, `-1`, `x` and the empty text
- **THEN** it accepts the first three and refuses the others
