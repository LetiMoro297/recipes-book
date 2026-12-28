## MODIFIED Requirements

### Requirement: Navigation through the flow
The flow module SHALL give pure functions: `nextScreen` and `previousScreen` (`undefined` at the ends), `isDone`, `reachable` and `firstOpen`. A `field` screen is done when `checkAnswer` finds no error in the draft's value with the options of the field or its source (a blank optional one is done); a `create` screen when every pending ingredient is described; a `summary` screen is always done; a screen is reachable when every screen before it is done.

#### Scenario: Next and previous
- **WHEN** `nextScreen` and `previousScreen` are asked on the ingredient flow for `name`, `allergens` and `riepilogo`
- **THEN** `nextScreen` gives `category`, `riepilogo` and `undefined`; `previousScreen` gives `undefined`, `origin` and `allergens`

#### Scenario: Reachable and first open
- **WHEN** the ingredient draft is empty, then has `name: 'Aglio'` and `category: 'verdura'`, then is complete (`cost`, `diet` and `allergens: ['none']` too), with `verdura` among the categories
- **THEN** `firstOpen` is `name`, then `cost`, then `riepilogo`; `reachable` is true for `name` only, then for `name`, `category` and `cost`, then for every screen

#### Scenario: Value outside the choices
- **WHEN** the draft has `category: 'carne'` and the categories are `verdura` only
- **THEN** `isDone` is false for `category` and `firstOpen` is `category`

#### Scenario: The summary waits for the new ingredients
- **WHEN** a recipe draft complete up to `steps` has a line `{ingredient: 'peperoncino'}` registered as new, with no answers for it, and then `ingredient_drafts: {peperoncino: {category: 'verdura', cost: 'low', diet: 'vegan', allergens: ['none']}}`
- **THEN** `firstOpen` is `new_ingredients` and `reachable` of `riepilogo` is false, then `firstOpen` is `riepilogo`

## ADDED Requirements

### Requirement: Nessuno excludes the other choices
On "Allergeni?" the list of picked values SHALL never hold "Nessuno" together with an allergen: picking "Nessuno" replaces the allergens picked, and picking an allergen replaces "Nessuno". The screen has no "Salta": with nothing picked, "Avanti" shows the required-answer error.

#### Scenario: Switching between them
- **WHEN** a person picks "Latte" and "Uova", then "Nessuno", then "Glutine"
- **THEN** the picked list is in turn "Latte" and "Uova", only "Nessuno", only "Glutine"

#### Scenario: Summary
- **WHEN** the answer is "Nessuno"
- **THEN** the summary shows "Nessuno" under "Allergeni?"

#### Scenario: Draft stored before this change
- **WHEN** a stored ingredient draft with every other answer and no `allergens` is resumed
- **THEN** the summary cannot be reached and "Allergeni?" is the first open screen
