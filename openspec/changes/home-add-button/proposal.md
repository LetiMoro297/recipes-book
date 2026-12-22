## Why

Adding content is an action, not a place to browse: it gets its own button on the home, and the side menu keeps only the two lists.

## What Changes

- The home shows a "+ Aggiungi" button, a link to `/aggiungi`, at the bottom left of the screen.
- The side menu loses its "Aggiungi" entry: it holds "Ricette" and "Ingredienti". As a result, no menu entry is current on `/aggiungi`.

Out of scope:

- the button on any page other than the home, the error page shown at `/` included;
- the `/aggiungi` choice page and the wizard;
- the back button, the header, the title and the box drawing and animation.

Depends on: none.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `cookbook-home`: the home also holds the "+ Aggiungi" button.
- `site-menu`: the drawer has no "Aggiungi" entry.
- `site-add-wizard`: the choice page is reached from the home button, not from the menu.

## Impact

`src/routes/+page.svelte`, `src/lib/site-menu.ts`, their unit and e2e tests, `README.md`, `docs/manual-steps.md`. No new dependency, no data change.
