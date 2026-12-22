## MODIFIED Requirements

### Requirement: Lists in the summary
The recipe summary SHALL show each list under the catalogue's question as an ordered readable list (each entry's text, its group when grouped, "Nuovo" on a line whose ingredient is new; `—` when empty), and each new ingredient to create with its answers. Every section of a summary SHALL have exactly one link "Modifica", to its screen (the list screen, or the hub of the new ingredients), and no entry SHALL have a link of its own.

#### Scenario: Lists
- **WHEN** the recipe summary is rendered with the ingredient Farina and the unit `g`, `lines_grouped: false`, the lines `{ingredient: 'farina', quantity: 200, unit: 'g'}` and `{ingredient: 'peperoncino'}` (new, described as `category: 'verdura'`, `cost: 'low'`, `diet: 'vegan'`), `steps_grouped: true` and the steps `{group: 'Impasto', text: 'Mescola.'}`
- **THEN** it shows "Ingredienti?" with "200 g Farina" and "Peperoncino" (marked "Nuovo"), "Passaggi?" with "Mescola." under "Impasto", the new ingredient "Peperoncino" with its answers (category "Verdura", cost "Costo basso", diet "Vegano"), and the links "Modifica" to `/aggiungi/ricetta/ingredients`, `/aggiungi/ricetta/steps` and `/aggiungi/ricetta/new_ingredients`

#### Scenario: One link per section
- **WHEN** the recipe summary of the previous scenario is rendered, and the ingredient summary of an empty draft
- **THEN** the first has 16 links "Modifica" and the second 8, one for each section and each to a different `/aggiungi/<kind>/<screen>`, and none to an entry address

#### Scenario: Nothing written
- **WHEN** the recipe summary is rendered with no list entries
- **THEN** both lists show `—` with their link, and there is nothing about new ingredients

#### Scenario: Linked errors (checked on the render)
- **WHEN** the recipe summary is rendered with an error whose field is `ingredients`
- **THEN** the message has a link "Correggi" to `/aggiungi/ricetta/ingredients`

#### Scenario: Changing a row from the summary (manual)
- **WHEN** "Modifica" of the ingredients, of the steps and of the new ingredients is followed from the summary
- **THEN** the list screens offer to edit, add and remove rows and the hub offers each new ingredient; manual step in `docs/manual-steps.md`
