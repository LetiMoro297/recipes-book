## Why

A missing allergen list today means both "contains none" and "nobody said", and the site shows nothing in either case. Whoever reads a recipe can take an unanswered question for a safe dish.

## What Changes

- The question "Allergeni?" becomes required, with a choice "Nessuno" that excludes every allergen.
- The database records a declared "no allergens" apart from "not stated". Ingredients already saved without allergens become "not stated"; no data is rewritten.
- Ingredient page and ingredient card: "Allergeni" shows the names, "Nessuno" or "non indicato"; it is never absent.
- Recipe page and schedario card: when an ingredient's allergens are not stated, a warning says they are incomplete and names it.
- Content files accept `allergens: [none]`; an absent field still means "not stated". The backup keeps the difference.

Out of scope: editing or completing saved ingredients (`ingredient-edit`); requiring allergens in content files; naming incomplete allergens in the shopping list or elsewhere; rewriting data of the production or staging database.

## Depends on

`wizard-limits` (integrated).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `content-add-core`: allergens are a required answer of the site, with "Nessuno".
- `content-add-save`: the declaration is saved.
- `content-files`: `none` in an ingredient file.
- `recipe-schema`: the database keeps the declaration.
- `yaml-backup`: the declaration is exported.
- `site-add-wizard`: "Nessuno" excludes the other choices.
- `site-labels`: the three new texts.
- `ingredient-page`, `ingredient-card`: the allergen line in its three states.
- `recipe-page`, `card-index`: the incomplete-allergens warning.

## Impact

One migration adding a column to `ingredient` (applied by the deploy); the field catalogue, draft, checks and choices input; the content import and backup export; the catalogue queries; the ingredient page, ingredient card, recipe page and index card; test fixtures, ingredient template and `docs/content.md`. No new dependency.
