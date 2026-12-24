## Why

On a slow network, after a browser Back that is still loading the home, a first click on the box correctly opens `/schedario` with no animation. That click starts a `link` navigation which hides the pending Back, so a second click animates and replaces the history entry gone back to: that page is lost from the history.

## What Changes

- A browser Back counts as pending until a page shows, whatever was clicked in between (the box, "+ Aggiungi", a menu link).
- Every box click meanwhile follows the link: no animation, no history entry replaced.

## Out of scope

- Any other change to the box opening, its animation or "leaving the home".
- Box clicks while a link is loading with no Back pending.
- A component-level test harness with a DOM.

## Dependencies

None.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `cookbook-home`: "Box click while a page is loading" covers every click while a Back is pending, not only the first.

## Impact

`src/routes/+page.svelte`, `src/lib/home-box.ts` and their unit tests; one step of `docs/manual-steps.md`; the row `home-back-click` of `docs/roadmap.md` is left to the Orchestrator. No new dependency.
