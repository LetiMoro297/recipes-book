## MODIFIED Requirements

### Requirement: Page fills the viewport
The shared layout SHALL NOT leave an empty area under the content of a page. The page SHALL be at least as tall as the viewport, so a short page fills it with the paper background and needs no scrolling, and a long page ends with its content plus the bottom padding that keeps room for the back button (capability `back-button`), with no other extra scroll height. This SHALL hold for every page, including the not-found and error pages, and SHALL be done in the shared layout (`src/routes/+layout.svelte` and `src/app.css`), not per page.

#### Scenario: Rule in the shared layout
- **WHEN** the layout and the global stylesheet are read
- **THEN** the page column has a minimum height of the viewport with the content area growing, the bottom padding is just enough for the back button (at least 4.5rem, at most 6rem), and no page component sets a fixed height or margin to fill the screen

#### Scenario: Short and long pages (manual)
- **WHEN** a short page (`/no-such-page`, an ingredient with few parts) and a long page (a recipe with many steps) are opened at 360 and at 1280 pixels wide
- **THEN** the short page fills the viewport with no scrolling, and the long page ends right after its content and the room of the back button; manual step in `docs/manual-steps.md`
