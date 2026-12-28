## Why

The link of the recipe card ("Vai alla ricetta") and the link of the ingredient card ("Vai all'ingrediente") are in `--accent` on `--accent-soft`: contrast 4.25 (vegan), 2.61 (vegetarian), 3.62 (none). All are below 4.5:1.

## What Changes

- Both links take the dark diet shade `--accent-ink`, which already exists.
- No other colour changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `card-index`: the colour and contrast of the link to the recipe.
- `ingredient-card`: the colour and contrast of the link to the ingredient.

## Impact

`src/lib/IndexCard.svelte`, `src/lib/IngredientCard.svelte`, `src/app.css.test.ts`. No new dependency.

## Dependencies

`tests-docs-cleanup` (already integrated).

## Out of scope

- The values of the diet colours.
- Other uses of `--accent` (borders, icons, outlines) and other links.
- The ruled lines and paper background of the cards.
