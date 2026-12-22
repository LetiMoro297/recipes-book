## Why

The wizard summary puts a "Modifica" on every section and another on every ingredient, step and new ingredient. The per-row links are noise: the list screen already lets the person pick a row, add one or remove one.

## What Changes

- The summary has exactly one "Modifica" per section and no link on any row.
- A list section (ingredients, steps) opens its list screen; the new ingredients section opens their hub, where one picks the ingredient to change.
- A single-value section (a field or a groups question) opens its question, as today.

Out of scope:

- The list, hub, entry and question screens, and where "Avanti" leads after an edit (on to the next screen of the flow, as today).
- The "Correggi" links of a refused save: an error on an entry still opens that entry's screen.
- The "Foto" section of `site-photo-upload`, and the photo hint it replaces.

Dependencies: none.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `site-add-wizard`: "Lists in the summary" — the entries and new ingredients lose their own "Modifica".

## Impact

`src/lib/add-content/SummaryScreen.svelte`, its tests in `screens.test.ts`, `docs/manual-steps.md`. No route, data, draft or dependency change.
