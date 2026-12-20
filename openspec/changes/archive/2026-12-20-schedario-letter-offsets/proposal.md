## Why

On the card index all 26 letter tabs sit at the left edge, like a plain list. In a real card box the dividers' tabs are staggered along the edge, so the eye finds a letter by its position. Spreading the tabs from the left edge to the right edge does that.

## What Changes

- Card index: the tab of each divider is shifted horizontally. `A` is at the left edge of the divider, `Z` at the right edge, and the other 24 letters are equally spaced between them (the same distance from each letter to the next).
- The shift follows the width of the divider: there is no fixed maximum in pixels or percent. The distance between the first and the last position is the divider's width minus the tab's own width.
- `README.md` describes the staggered tabs and has a manual check.

Out of scope: the recipe tabs (their offsets stay as they are); the divider line, colours and tab size; the order and number of dividers; the card opening motion.

## Dependencies

None.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `card-index`: adds "Divider tab position".

## Impact

- `src/routes/schedario/+page.svelte`, `src/lib/card-index.ts` (and its test), `src/routes/schedario/page.test.ts`, `README.md`.
- No data, schema, import, e2e or dependency change.
