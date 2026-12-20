## MODIFIED Requirements

### Requirement: Paper cookbook look
Every page SHALL have the look of a paper cookbook: a cream/ivory background, warm brown text, warm pastel colours, serif headings and a light vintage touch. The colours SHALL be defined once, as CSS custom properties in one global stylesheet (`src/app.css`), and the pages SHALL use them instead of repeating values. The body text and its background SHALL have a contrast ratio of at least 4.5:1.

#### Scenario: Palette defined once
- **WHEN** the global stylesheet is read
- **THEN** it defines custom properties for the page background (`--color-paper`) and the text (`--color-ink`), the contrast ratio between the two is at least 4.5:1, and the headings use a serif font stack

#### Scenario: Look on a page (manual)
- **WHEN** `/` is opened in a browser on the production build
- **THEN** the page has a cream background, warm brown text and serif headings, as described above; manual step in `docs/manual-steps.md`

### Requirement: Diet colours
The global stylesheet SHALL define the diet colours once, for reuse by every page that shows a diet. For each diet code (`vegan`, `vegetarian`, `none`) it SHALL define a strong colour `--diet-<code>` (text, borders) and a soft colour `--diet-<code>-soft` (backgrounds): vegan is green; vegetarian is a lighter green (strong) with a warm yellow (soft); none is terracotta (a warm red/orange).

#### Scenario: Three diets defined
- **WHEN** the global stylesheet is read
- **THEN** it defines `--diet-vegan`, `--diet-vegan-soft`, `--diet-vegetarian`, `--diet-vegetarian-soft`, `--diet-none` and `--diet-none-soft`, and the list of the three diet codes is the one of `src/lib/content-codes.ts`

#### Scenario: Colours distinguishable (manual)
- **WHEN** the six values are looked at in DevTools (`:root` computed styles) or applied to swatches
- **THEN** vegan reads as green, vegetarian as lighter green with warm yellow, none as red/orange, and the three diets are told apart at a glance; manual step in `docs/manual-steps.md`

### Requirement: Page fills the viewport
The shared layout SHALL NOT leave an empty area under the content of a page. The page SHALL be at least as tall as the viewport, so a short page fills it with the paper background and needs no scrolling, and a long page ends with its content plus a modest bottom padding, with no extra scroll height. This SHALL hold for every page, including the not-found and error pages, and SHALL be done in the shared layout (`src/routes/+layout.svelte` and `src/app.css`), not per page.

#### Scenario: Rule in the shared layout
- **WHEN** the layout and the global stylesheet are read
- **THEN** the page column has a minimum height of the viewport with the content area growing, the bottom padding is a small value, and no page component sets a fixed height or margin to fill the screen

#### Scenario: Short and long pages (manual)
- **WHEN** a short page (`/no-such-page`, an ingredient with few parts) and a long page (a recipe with many steps) are opened at 360 and at 1280 pixels wide
- **THEN** the short page fills the viewport with no scrolling, and the long page ends right after its content, with no large empty area below it; manual step in `docs/manual-steps.md`

### Requirement: Back link element
The recipe page and the ingredient page SHALL show, as the first element of their content (above the photo), a back link: the arrow "←" (hidden from assistive technology) followed by a text. The link SHALL be a plain link (no JavaScript, no browser history), in the paper cookbook look (palette colours of `src/app.css` only).

#### Scenario: Look (manual)
- **WHEN** a recipe page and an ingredient page are opened at 360 and at 1280 pixels wide
- **THEN** the link reads as a link in the cookbook palette and sits at the top of the content column; on the ingredient page clicking it opens the ingredient list, on the recipe page it opens the card index with that recipe's card open; manual step in `docs/manual-steps.md`
