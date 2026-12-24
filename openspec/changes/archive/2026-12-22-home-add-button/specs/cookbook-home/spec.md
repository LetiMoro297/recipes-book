## ADDED Requirements

### Requirement: Add button on the home
The home SHALL show a plain link to `/aggiungi` (`addPath`) after the box link, reading "+ Aggiungi", with the accessible name "Aggiungi": the "+" is hidden from assistive technology. "Aggiungi" comes from `src/lib/labels.ts` (`addLabel`). No other page shows this button, the error page shown at `/` included.

#### Scenario: Markup
- **WHEN** `GET /` is requested over HTTP
- **THEN** the page content has, after the box link, one `a` with `href="/aggiungi"` holding "+" in an element with `aria-hidden="true"` followed by the text "Aggiungi", with no `aria-label`

#### Scenario: Only on the home
- **WHEN** `GET /schedario`, `GET /ingredienti`, `GET /aggiungi` and `GET /no-such-page` are requested over HTTP
- **THEN** none of the HTML has a link to `/aggiungi` whose content starts with "+"

#### Scenario: Without JavaScript and by keyboard (manual)
- **WHEN** Tab is pressed on the home until the button has focus, then Enter is pressed; then the same click is made with JavaScript disabled
- **THEN** the focus reaches it after the box, with a visible indicator, and both times `/aggiungi` opens; manual step in `docs/manual-steps.md`

### Requirement: Add button position and look
The button SHALL be fixed at the bottom left of the viewport, about 1 rem from the left and bottom edges, at least 3.5 rem tall, in the paper and ink colours (`--color-paper` background, `--color-ink` text and border, no colour literal, no image; ADR 0003), with a visible `--color-accent` outline on keyboard focus.

#### Scenario: Rule in the home
- **WHEN** the style of `src/routes/+page.svelte` is read
- **THEN** the button's rules have `position: fixed` with `left` and `bottom` of 1rem, a minimum height of at least 3.5rem, `var(--color-paper)` as background, `var(--color-ink)` as colour, a `:focus-visible` outline using `var(--color-accent)`, and no colour literal

#### Scenario: Look (manual)
- **WHEN** the home is opened at 360 and at 1280 pixels wide
- **THEN** "+ Aggiungi" sits at the bottom left of the screen, reads as part of the paper cookbook and covers neither the title nor the box; manual step in `docs/manual-steps.md`

### Requirement: Add button under the box zoom
The button SHALL NOT stay on top of the box opening: the zoom and its top view cover it, so that at the end of the zoom only the top view is visible.

#### Scenario: Zoom covers the button (manual)
- **WHEN** the box is clicked on the home, and after `/schedario` has shown, Back is pressed
- **THEN** during the zoom the button disappears under the box and the top view; on return it is at the bottom left again; manual step in `docs/manual-steps.md`

### Requirement: Leaving the home while the box opens
Leaving the home in the same tab while the box is opening (the add button, a menu link, the browser's Back) SHALL cancel the pending navigation to `/schedario`: the person stays where they went, also when that page takes longer to load than the animation. This overrides the final navigation of "Box opening click".

#### Scenario: Add button during the opening (manual)
- **WHEN** on the home the box is clicked and, while the lid is opening, "+ Aggiungi" is clicked; then the same with the network throttled in DevTools, so that `/aggiungi` takes more than 2 seconds
- **THEN** `/aggiungi` opens and stays: `/schedario` never shows, and one Back returns to the home with the box closed and at rest; manual step in `docs/manual-steps.md`

#### Scenario: Other ways of leaving (manual)
- **WHEN** the box is clicked and, while it is opening, "Ingredienti" is chosen from the menu; then again with "Ricette"; then, on a home reached from `/ingredienti`, the box is clicked and the browser's Back is pressed during the opening
- **THEN** the pages shown are `/ingredienti`, `/schedario` (one Back returns to the home) and `/ingredienti`, and none of them changes by itself afterwards; manual step in `docs/manual-steps.md`

### Requirement: Box click while a page is loading
A click that would open the box ("Box opening click") while another navigation from the home is still loading SHALL first cancel that navigation, then play the opening as usual: its page never shows, and leaving during the opening cancels it as usual. A click while a browser Back is pending is the exception: `/schedario` opens with no animation ("Box click decision").

#### Scenario: Box click while a link is loading (manual)
- **WHEN** with the network throttled so that `/aggiungi` and `/ingredienti` take more than 2 seconds, "+ Aggiungi" is clicked on the home and then the box; then the same choosing "Ingredienti" from the menu before the box
- **THEN** each time the box opens with its lid movement and zoom, `/schedario` shows, the page chosen first never does, and one Back returns to the home with the box closed and at rest; manual step in `docs/manual-steps.md`

#### Scenario: Leaving again during that opening (manual)
- **WHEN** with the same throttling "+ Aggiungi" is clicked, then the box, and during the opening "Ingredienti" is chosen from the menu
- **THEN** `/ingredienti` shows and stays: neither `/aggiungi` nor `/schedario` shows; manual step in `docs/manual-steps.md`

#### Scenario: Box click while Back is loading (manual)
- **WHEN** on a home reached from `/ingredienti`, with the same throttling, the browser's Back is pressed and then the box is clicked once
- **THEN** `/schedario` opens with no animation, and Back from it does not skip or repeat a page other than the home; manual step in `docs/manual-steps.md`

## MODIFIED Requirements

### Requirement: Home route
The site SHALL serve the home at `/`: at the top the embroidered title, below it the recipe box, then the add button ("Add button on the home"), and nothing else in the page content (no list, no link to `/ricette/` or `/ingredienti/`, no back link). The `<title>` is the site name (capability `site-layout`). The page reads nothing from the database, so it is the same whatever was imported.

#### Scenario: Page served
- **WHEN** `GET /` is requested over HTTP
- **THEN** the answer is HTTP 200, the `<title>` is "Ricettario collaborativo", and the page content has exactly one `h1` followed by the box link and the add button

#### Scenario: No lists
- **WHEN** the database holds the recipe `torta` ("Torta") and the ingredient `aglio` ("Aglio"), and `GET /` is requested
- **THEN** the HTML contains neither "Torta" nor "Aglio", no link to `/ricette/` or `/ingredienti/`, and none of "Nessuna ricetta." and "Nessun ingrediente."

#### Scenario: Empty database
- **WHEN** the database holds no recipe and no ingredient, and `GET /` is requested
- **THEN** the answer is HTTP 200 with the same title, box and button

### Requirement: Recipe box link markup
Below the title the home SHALL show the recipe box, the drawing of "Box drawing layers" (three stacked images, decorative: `alt=""`), with no inline SVG and no `data:` URL. The box SHALL be one plain link to `/schedario` (`cardIndexPath`) with the accessible name "Apri lo schedario" (defined once in `src/lib/labels.ts`) and no visible text; its drawing is hidden from assistive technology.

#### Scenario: Link markup
- **WHEN** `GET /` is requested over HTTP
- **THEN** the page content has exactly two links, the first with `href="/schedario"` and `aria-label="Apri lo schedario"`, whose content is only the three images of "Box drawing layers", hidden from assistive technology (no visible text)

#### Scenario: Label defined once
- **WHEN** `src/lib/labels.ts` and the home are read
- **THEN** "Apri lo schedario" is defined in `src/lib/labels.ts` and not written in the home

### Requirement: Box opening click
A primary-button click on the box with no modifier key (or Enter on it) SHALL, when JavaScript runs, reduced motion is not asked and no browser Back is pending, play the lid movements ("Box lid animation") then the zoom ("Box zoom"), and navigate to `/schedario` as the link would (one history entry); `/schedario` appears with no animation of its own. While the animation runs, further clicks on the box do nothing and the zoom causes no scrollbar.

#### Scenario: Second click (manual)
- **WHEN** the box is clicked again while it is opening
- **THEN** the animation goes on unchanged and `/schedario` is opened once (a single Back returns to the home); manual step in `docs/manual-steps.md`

### Requirement: Box click decision
A click with a modifier key (Ctrl, Cmd, Shift, Alt) or another button SHALL be left to the browser (e.g. a new tab), with no animation. The decision SHALL be a pure function in `src/lib/home-box.ts` that, from the button and modifier keys, whether reduced motion is asked, whether the box is already opening and whether a browser Back is pending, returns: animate, follow the link (no animation; also for a pending Back), or ignore (already opening).

#### Scenario: Click decision (checked on the pure function)
- **WHEN** the decision is computed for: a primary click with no modifier, reduced motion not asked, not opening, no Back pending; the same click while opening; a primary click with Ctrl, with Cmd (meta), with Shift and with Alt; a middle-button click; a primary click with reduced motion asked; a primary click with a Back pending
- **THEN** the results are, in order: animate; ignore; follow, follow, follow and follow; follow; follow; follow

#### Scenario: Modified click (manual)
- **WHEN** the box is clicked with Cmd (macOS) or Ctrl (other systems), or with the middle button
- **THEN** `/schedario` opens in a new tab and the box on the home does not move; manual step in `docs/manual-steps.md`
