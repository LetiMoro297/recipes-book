## Context

The pages share `src/routes/+layout.svelte` (header and `<main class="page">`) and `src/app.css`. No page sets a fixed height, so the cause of the empty area under the content is not visible in the code.

## Decisions

- **All year = all months highlighted.** `seasonCells(months)` marks every cell `inSeason` when `months` is empty (no months means available all year); a list of all 12 months gives the same result. The page always renders the strip, with no `{:else}` branch and no "Tutto l'anno" text. The strip keeps its accessible texts ("gennaio (di stagione)" …).
- **Empty space.** The Generator first finds the cause in a real browser (DevTools or a Playwright script, short and short-lived pages, all page types), and records it in a task note or commit message. The fix is in the shared layout only: the page is a column at least as tall as the viewport (`min-height: 100dvh` on a flex column, `main` growing), with a modest bottom padding, so the end of the content (there is no footer) sits at the top part of a short page without extra scrolling, and nothing leaves extra scroll height on a long one. If the cause is a rule in a page component, it is removed there instead of being worked around.
- **Back link.** One component, `src/lib/BackLink.svelte`: a plain `<a href="/">` (same eslint exception as the header link, no JavaScript history) rendering the arrow, hidden from assistive technology, and the text. The text is defined once as a label in `src/lib/labels.ts` (`homeLinkLabel`, "Torna alla home"), not repeated in the pages. Both pages render it as the first element of their content, above the photo; its style (accent colour from the palette, small serif or body text, underline on hover) lives in the component, with no new colour values.
- **Tests.** The strip and the back link are covered by the existing component tests (`page.test.ts` of both pages) and e2e specs; the stylesheet rule by `src/app.css.test.ts` or the layout test. The look itself is a manual step: there are no browser tests.

## Risks / Trade-offs

- A `min-height: 100dvh` page with `main` growing leaves the space under a short page empty but invisible, since the background is the same paper. That is the intended result ("fills the viewport"), not a regression.
