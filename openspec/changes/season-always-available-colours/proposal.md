## Why

On the ingredient page the selected months of the season strip differ from the others only by border and background; their letters stay the same ink colour. Colouring the letters with the diet accent makes the selected months stand out more.

## What Changes

- On the ingredient page, the visible text of every selected month label takes a darker shade of the diet colour (new token `--accent-ink`, at least 4.5:1 contrast on `--accent-soft`). This holds for ingredients with months and for ingredients without months (all 12 selected).
- Unselected months, and the border and background of selected months, are unchanged.
- The manual README step "Strip highlighted" describes the coloured letters.

## Capabilities

### New Capabilities

none

### Modified Capabilities

- `ingredient-page`: requirement "Season strip" gains the colour of the selected month labels.

## Out of scope

- Border, background and weight of selected months; any change to unselected months.
- "Season all year" stays as written: an ingredient without months is identical to one with the 12 months.
- Data, `seasonCells`, accessible texts, markup.

## Dependencies

none

## Impact

`src/routes/ingredienti/[id]/+page.svelte` and `src/app.css` (CSS only), `README.md`.
