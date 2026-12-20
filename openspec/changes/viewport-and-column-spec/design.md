## Context

The code already satisfies both rules: `src/app.html` and `src/error.html` have `<meta name="viewport" content="width=device-width, initial-scale=1" />`, and `.page` in `src/app.css` has `max-width: 42rem; margin: 0 auto`. The change only specifies and tests them.

## Decisions

- **Capability `site-layout`**: it owns the shared look and layout of every page, and the removed requirement came from it. No new capability.
- **Unit tests, not e2e**: both rules are static text (two HTML templates, one CSS rule), so reading the files, as `src/app.css.test.ts` already does, is enough; no build or server is needed (`docs/conventions.md`). The tests check the declaration, not the rendered pixels; the centred look at 1280 px is not added to the manual steps.
- **Viewport test on both templates**: `src/app.html` is the page shell and `src/error.html` the shell used when the app itself fails; each must carry the tag.
- **Column test**: the `.page` rule must have a `max-width` and `margin` with auto sides, and the shared layout (`src/routes/+layout.svelte`) must give its `main` the class `page`, so every page's content is in that column (the header bar spans the full width, capability `site-menu`). The test does not fix the width value.
