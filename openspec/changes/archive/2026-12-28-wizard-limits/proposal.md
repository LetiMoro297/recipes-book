## Why

On a 360 px phone the fixed back arrow covers "Avanti". The numbers of a recipe have no upper bound: 150 servings is saved and 1e20 answers HTTP 500. The 10 MB limit of a save trusts `Content-Length`, so a body sent without it is not limited.

## What Changes

- The content of every page keeps room at the bottom for the back arrow; the browser test clicks the wizard buttons instead of pressing Enter.
- A recipe is for at most 30 people, with at most 2880 minutes of preparation and 2880 of cooking: in the wizard, in the save and in the import. **BREAKING** for content files over these limits.
- The 10 000 000 byte limit of a save counts the bytes received, with or without `Content-Length`.
- Choosing a photo of any size stays possible (the browser compresses it): specified and tested, no behaviour change.

## Out of scope

- The servings control of the recipe page: stays 1 to 99.
- The `check` constraints and the data of the database: no migration; recipes already saved over the limits are left as they are.
- The backup restore bug listed in the roadmap.
- Limits on other numbers (ingredient quantities), and on the number or weight of photos.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `back-button`: the button covers no control of the page.
- `site-layout`: the bottom padding of the page is the room of the back button.
- `content-files`: upper limits of `servings`, `prep_minutes`, `cook_minutes`.
- `content-import`: those limits are range errors.
- `content-add-core`: the light checks apply the same limits.
- `site-add-wizard`: hints and errors state the limits; the upload limit counts the bytes received; photos of any weight.
- `browser-tests`: the add flow clicks the wizard buttons.

## Impact

`src/app.css` and its test; the field catalogue and the content validation; the save action of the summary; `content/templates/recipe.yaml`, `docs/content.md`; unit, HTTP and browser tests. No new dependency, no schema change.

## Dependencies

`tests-docs-cleanup` (already integrated). `allergens-declared` depends on this change.
