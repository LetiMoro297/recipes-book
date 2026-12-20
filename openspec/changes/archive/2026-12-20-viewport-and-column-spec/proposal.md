## Why

`adr-0003-trim` removed the requirement "Mobile first, no outside resources" and the "centred column at 1280 pixels" clauses, because ADR 0003 no longer asks for them. Two of the removed behaviours are still wanted and the code still has them, but nothing in the specs or the tests protects them: the viewport meta tag and the content column centred on desktop.

## What Changes

- Spec `site-layout`: two new requirements, "Viewport meta tag" and "Centred content column", each with one automated scenario.
- Two unit tests, one per scenario, in `src/app.css.test.ts` (it already reads the stylesheet and the layout files).
- No behaviour change: the code, styles and meta tags stay as they are.

## Out of scope

- Any layout or style change; guarantees at 360 px (no horizontal scrolling, readable without zooming).
- ADRs (these are specs, not business decisions) and process documents.
- Manual steps.

## Dependencies

None.

## Impact

`openspec/specs/site-layout/spec.md` (at archive), `src/app.css.test.ts`.
