# cookbook-home Specification

## Purpose
Defines the home `/`: the embroidered title, the vintage recipe box that links to the card index `/schedario`, its opening animation and its behaviour under reduced motion.
## Requirements
### Requirement: Home route
The site SHALL serve the home at `/`: at the top the embroidered title, below it the recipe box, and nothing else in the page content (no list, no link to `/ricette/` or `/ingredienti/`, no back link). The `<title>` is the site name (capability `site-layout`). The page reads nothing from the database, so it is the same whatever was imported.

#### Scenario: Page served
- **WHEN** `GET /` is requested over HTTP
- **THEN** the answer is HTTP 200, the `<title>` is "Ricettario collaborativo", and the page content has exactly one `h1` followed by the box link

#### Scenario: No lists
- **WHEN** the database holds the recipe `torta` ("Torta") and the ingredient `aglio` ("Aglio"), and `GET /` is requested
- **THEN** the HTML contains neither "Torta" nor "Aglio", no link to `/ricette/` or `/ingredienti/`, and none of "Nessuna ricetta." and "Nessun ingrediente."

#### Scenario: Empty database
- **WHEN** the database holds no recipe and no ingredient, and `GET /` is requested
- **THEN** the answer is HTTP 200 with the same title and box

### Requirement: Embroidered title
The top of the home SHALL show the site name "Ricettario collaborativo" (`siteName`, `src/lib/site.ts`) as the page's only `h1`, read by assistive technology as that exact text. It SHALL look vintage and embroidered in pastel thread: a system font (the serif stack of `src/app.css`) with a stitch effect drawn with inline SVG and/or CSS. The thread colours SHALL be CSS custom properties named `--thread-<name>` in `src/app.css`, used by the title instead of repeated values. No font file, `@font-face`, image file, `data:` URL or resource from another origin is used. The title stays on one screen width: at 360 pixels wide it fits with no horizontal scrolling and is readable without zooming.

#### Scenario: Title markup
- **WHEN** the home is rendered
- **THEN** it has exactly one `h1`, whose text read by assistive technology is "Ricettario collaborativo"; any decorative drawing inside it is hidden from assistive technology (`aria-hidden="true"`)

#### Scenario: Thread colours defined once
- **WHEN** `src/app.css` and the home are read
- **THEN** `src/app.css` defines at least two `--thread-<name>` custom properties, and the home's title uses them through `var(--thread-…)`, with no colour value written in the home's markup or style

#### Scenario: Nothing from outside
- **WHEN** `GET /` is requested over HTTP and every stylesheet it links is requested
- **THEN** the HTML has no `img` element and no `data:` URL, every `href`, `src` and CSS `url(...)` is relative or on the same origin, and no `@font-face` is declared

#### Scenario: Embroidered look (manual)
- **WHEN** the home is opened at 1280 and at 360 pixels wide
- **THEN** the title reads as "Ricettario collaborativo" embroidered on the page in pastel thread, with visible stitches, vintage, readable at a glance, and at 360 pixels it fits with no horizontal scrolling; manual step in `README.md`

### Requirement: Recipe box link
Below the title the home SHALL show a vintage recipe box, drawn with inline SVG and/or CSS in the paper cookbook palette (custom properties of `src/app.css`), with no image file and no `data:` URL. The box SHALL be one plain link to `/schedario` (`cardIndexPath`) with the accessible name "Apri lo schedario" (defined once in `src/lib/labels.ts`) and no visible text; its drawing is hidden from assistive technology. It is reachable with the Tab key and shows a visible focus indicator. Without JavaScript, activating it opens `/schedario`. At 1280 pixels wide the box is about 24rem wide and centred; at 360 pixels it shrinks to the content width with no horizontal scrolling. Apart from the opening animation, nothing on the home moves.

#### Scenario: Link markup
- **WHEN** `GET /` is requested over HTTP
- **THEN** the page content has exactly one link, with `href="/schedario"` and `aria-label="Apri lo schedario"`, whose content is only drawing hidden from assistive technology (no visible text)

#### Scenario: Label defined once
- **WHEN** `src/lib/labels.ts` and the home are read
- **THEN** "Apri lo schedario" is defined in `src/lib/labels.ts` and not written in the home

#### Scenario: Keyboard (manual)
- **WHEN** the home is opened and Tab is pressed until the box has focus, then Enter is pressed
- **THEN** the box shows a visible focus indicator and Enter opens it as a click does; manual step in `README.md`

#### Scenario: Without JavaScript (manual)
- **WHEN** JavaScript is disabled in DevTools, the home is reloaded and the box is clicked
- **THEN** `/schedario` opens; manual step in `README.md`

#### Scenario: Size and look (manual)
- **WHEN** the home is opened at 1280 and at 360 pixels wide
- **THEN** at 1280 pixels the box is about 24rem wide, centred under the title, and reads as a closed vintage recipe box in the cookbook palette; at 360 pixels it fits the width with no horizontal scrolling; nothing moves while the page is idle or the pointer hovers it; manual step in `README.md`

### Requirement: Opening the box
A primary-button click on the box with no modifier key (or Enter on it) SHALL, when JavaScript runs and reduced motion is not asked: open the lid (about 0.5 s), then zoom into a top view of the open box (about 0.7 s) filling the viewport and ending in the colours of the `/schedario` box, then navigate to `/schedario` as the link would (one history entry). `/schedario` then appears with no animation of its own. While the animation runs, any further click on the box does nothing and the page shows no scrollbar caused by the zoom. A click with a modifier key (Ctrl, Cmd, Shift, Alt) or with another button is left to the browser (e.g. a new tab), with no animation. Going Back from `/schedario` SHALL show the home with the box closed and at rest, also when the browser restores the page from its cache.

The decision for a click SHALL be a pure function in `src/lib/home-box.ts` that, from the click's button and modifier keys, whether reduced motion is asked and whether the box is already opening, returns one of: animate, follow the link (no animation), or ignore.

#### Scenario: Click decision (checked on the pure function)
- **WHEN** the decision is computed for: a primary click with no modifier, reduced motion not asked, not opening; the same click while opening; a primary click with Ctrl, with Cmd (meta), with Shift and with Alt; a middle-button click; a primary click with reduced motion asked
- **THEN** the results are, in order: animate; ignore; follow, follow, follow and follow; follow; follow

#### Scenario: Open and land (manual)
- **WHEN** the home is opened at 1280 pixels wide and the box is clicked
- **THEN** the lid opens, then the view zooms into the open box seen from above, in about 1.2 s in all, then `/schedario` shows with no animation of its own and no flash of another colour; manual step in `README.md`

#### Scenario: Second click (manual)
- **WHEN** the box is clicked again while it is opening
- **THEN** the animation goes on unchanged and `/schedario` is opened once (a single Back returns to the home); manual step in `README.md`

#### Scenario: Back to the home (manual)
- **WHEN** the box is clicked, `/schedario` has shown, and Back is pressed
- **THEN** the home shows with the title and the box closed and at rest; manual step in `README.md`

#### Scenario: Modified click (manual)
- **WHEN** the box is clicked with Cmd (macOS) or Ctrl (other systems), or with the middle button
- **THEN** `/schedario` opens in a new tab and the box on the home does not move; manual step in `README.md`

### Requirement: Reduced motion on the home
When the device asks for reduced motion (`prefers-reduced-motion: reduce`, ADR 0003), nothing on the home SHALL move: a click on the box goes straight to `/schedario`, with no lid opening and no zoom.

#### Scenario: Reduced motion (manual)
- **WHEN** reduced motion is emulated in DevTools (Rendering, `prefers-reduced-motion: reduce`) and the box is clicked
- **THEN** `/schedario` opens at once, with no movement on the home; manual step in `README.md`
