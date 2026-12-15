## Context

- `src/routes/+layout.svelte`: `<header>` holds a `div.page` (global rule in `src/app.css`: `max-width: 42rem`, centred, `padding: 0 1rem`) with `SiteMenu`, the site name link (not on the home) and an empty `span.spacer` as wide as the button (2.75rem). `header .page` is a three-column grid `auto 1fr auto`, so the name is centred between the button and the spacer.
- `SiteMenu.svelte` renders the ☰ button and the popover drawer (`position: fixed; inset: 0 auto 0 0`), so the drawer already opens from the screen edge whatever its place in the DOM.
- `main.page` is the content column and is not touched.

## Goals / Non-Goals

**Goals:**
- ☰ at the left edge of the screen; the site name centred on the screen.

**Non-Goals:**
- Any change to the drawer, to `SiteMenu.svelte` or to `src/app.css`.

## Decisions

### Drop the content column from the header

The `div.page` wrapper in the header is removed and the grid moves to `header` itself: same three columns (`auto 1fr auto`), same `align-items` and `gap`, same spacer. The header already spans the full width, so the button lands at the screen's left edge and, because the columns are symmetric, the name stays centred on the screen (the content column is centred too, so name and content stay aligned). The header keeps its border, its vertical padding and `text-align: center`.

The `.page` class is a content-column rule (max width, centred, 1rem side padding); a full-width header must not use it. Alternatives: keep `.page` and pull the button out with a negative margin or absolute positioning (breaks on every width, hard to keep the name centred); a second wrapper only for the button (more markup for the same result).

### Edge spacing

The button is 2.75rem square with a centred 1.5rem glyph, so the glyph is already about 0.6rem from the screen edge and the touch target reaches the edge. The header gets no side padding. The right spacer keeps the name centred; with no padding on either side the name remains symmetric at every width. At 360 px the name may wrap, never overflow (as today).

### Where the change lives

Only `+layout.svelte` changes: the markup (remove the wrapper) and the styles (the grid on `header`, the `.page` selector dropped from the comment and rule). No test asserts the wrapper: the e2e and component tests match the `header` element and its content, not the `div`. The behaviour is visual, so it is checked by a manual step, like the rest of the menu look.
