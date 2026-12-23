## MODIFIED Requirements

### Requirement: Flow of screens
A flow SHALL be an ordered list of screens, each with an id and a type, built by `flowOf(kind, draft)` from the field catalogue in its order: a `field` screen per field that is not a `list`, in the place of each `list` field a `groups` screen then a `list` screen, then, only when the draft has a pending new ingredient, the `create` screen `new_ingredients`, and last `riepilogo` (`summary`). Question and hint are the catalogue's, not copied.

#### Scenario: Ingredient flow
- **WHEN** `flowOf('ingredient')` is read
- **THEN** its screen ids are `name`, `category`, `cost`, `diet`, `description`, `months`, `origin`, `allergens`, `riepilogo`, the first eight of type `field` and the last of type `summary`

#### Scenario: Recipe flow
- **WHEN** `flowOf('recipe')` is read with an empty draft
- **THEN** its screen ids are `title`, `index_title`, `description`, `servings`, `prep_minutes`, `cook_minutes`, `difficulty`, `course`, `source`, `link`, `notes`, `tools`, `lines_grouped`, `ingredients`, `steps_grouped`, `steps`, `riepilogo`, of the types `field` (the first twelve), `groups`, `list`, `groups`, `list` and `summary`

#### Scenario: Recipe flow with a new ingredient
- **WHEN** `flowOf('recipe', draft)` is read with a line `{ingredient: 'peperoncino'}` and `new_ingredients: {peperoncino: 'Peperoncino'}`, and again with `new_ingredients: {}` or with the registration used by no line
- **THEN** the first has `new_ingredients` of type `create` between `steps` and `riepilogo` (18 screens), the others have no such screen (17)

#### Scenario: Same questions as the catalogue
- **WHEN** the `field` screens of both flows and the `list` screens of the recipe flow are compared with `recipeFields` and `ingredientFields`
- **THEN** each screen's `field` is the very catalogue entry of its key, with no question or hint written in the wizard code

#### Scenario: Done and reachable across the lists
- **WHEN** `isDone`, `firstOpen` and `reachable` are asked on a recipe draft complete up to `tools`, with `farina` among the ingredients: (a) with nothing else, (b) with `lines_grouped: true` and the line `{ingredient: 'farina'}`, (c) with that line given `group: 'Impasto'`
- **THEN** `firstOpen` is `lines_grouped`, `ingredients` and `steps_grouped`; `isDone` of `ingredients` is false, false and true; `reachable` of `steps` is false in all three

### Requirement: Lists in the summary
The recipe summary SHALL show each list under the catalogue's question as an ordered readable list (each entry's text, its group when grouped, "Nuovo" on a line whose ingredient is new; `—` when empty), and each new ingredient to create with its answers. Every section of a summary SHALL have exactly one link "Modifica", to its screen (the list screen, or the hub of the new ingredients), and no entry SHALL have a link of its own.

#### Scenario: Lists
- **WHEN** the recipe summary is rendered with the ingredient Farina and the unit `g`, `lines_grouped: false`, the lines `{ingredient: 'farina', quantity: 200, unit: 'g'}` and `{ingredient: 'peperoncino'}` (new, described as `category: 'verdura'`, `cost: 'low'`, `diet: 'vegan'`), `steps_grouped: true` and the steps `{group: 'Impasto', text: 'Mescola.'}`
- **THEN** it shows "Ingredienti?" with "200 g Farina" and "Peperoncino" (marked "Nuovo"), "Passaggi?" with "Mescola." under "Impasto", the new ingredient "Peperoncino" with its answers (category "Verdura", cost "Costo basso", diet "Vegano"), and the links "Modifica" to `/aggiungi/ricetta/ingredients`, `/aggiungi/ricetta/steps` and `/aggiungi/ricetta/new_ingredients`

#### Scenario: One link per section
- **WHEN** the recipe summary of the previous scenario is rendered, and the ingredient summary of an empty draft
- **THEN** the first has 17 links "Modifica" and the second 8, one for each section and each to a different `/aggiungi/<kind>/<screen>`, and none to an entry address

#### Scenario: Nothing written
- **WHEN** the recipe summary is rendered with no list entries
- **THEN** both lists show `—` with their link, and there is nothing about new ingredients

#### Scenario: Linked errors (checked on the render)
- **WHEN** the recipe summary is rendered with an error whose field is `ingredients`
- **THEN** the message has a link "Correggi" to `/aggiungi/ricetta/ingredients`

#### Scenario: Changing a row from the summary (manual)
- **WHEN** "Modifica" of the ingredients, of the steps and of the new ingredients is followed from the summary
- **THEN** the list screens offer to edit, add and remove rows and the hub offers each new ingredient; manual step in `docs/manual-steps.md`
