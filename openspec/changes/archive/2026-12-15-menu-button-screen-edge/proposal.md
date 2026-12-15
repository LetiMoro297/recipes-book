## Why

The ☰ button sits inside the header's content column (`header .page`, at most 42rem wide), so on a wide screen it floats in the middle of the page instead of at the screen's left corner, away from the drawer it opens.

## What Changes

- The ☰ button sits at the left edge of the screen, outside the content column, on every page.
- The drawer is unchanged: it keeps opening from the left edge of the viewport.
- The site name stays centred in the header on every page where it is shown.
- The header bar spans the full width of the screen; the content column below it is unchanged.

Out of scope: the drawer (look, motion, behaviour), the menu entries, the home and the other pages' content, the header's border and height, the site name's look.

## Dependencies

None.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `site-menu`: "Menu button and drawer on every page": the button is at the left edge of the screen, not of the content column; new scenario "Button at the screen edge (manual)".

## Impact

- Changed: `src/routes/+layout.svelte` (header layout), `README.md` (menu manual steps).
- `site-layout` ("Site header and identity") is unchanged: the site name link is still centred and absent on the home.
- No new dependency, no schema change, no new ADR.
