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

### Requirement: Reduced motion on the home
When the device asks for reduced motion (`prefers-reduced-motion: reduce`, ADR 0003), nothing on the home SHALL move: a click on the box goes straight to `/schedario`, with no lid opening and no zoom.

#### Scenario: Reduced motion (manual)
- **WHEN** reduced motion is emulated in DevTools (Rendering, `prefers-reduced-motion: reduce`) and the box is clicked
- **THEN** `/schedario` opens at once, with no movement on the home; manual step in `docs/manual-steps.md`

### Requirement: Recipe box link markup
Below the title the home SHALL show the recipe box, the drawing of "Box drawing layers" (three stacked images, decorative: `alt=""`), with no inline SVG and no `data:` URL. The box SHALL be one plain link to `/schedario` (`cardIndexPath`) with the accessible name "Apri lo schedario" (defined once in `src/lib/labels.ts`) and no visible text; its drawing is hidden from assistive technology.

#### Scenario: Link markup
- **WHEN** `GET /` is requested over HTTP
- **THEN** the page content has exactly one link, with `href="/schedario"` and `aria-label="Apri lo schedario"`, whose content is only the three images of "Box drawing layers", hidden from assistive technology (no visible text)

#### Scenario: Label defined once
- **WHEN** `src/lib/labels.ts` and the home are read
- **THEN** "Apri lo schedario" is defined in `src/lib/labels.ts` and not written in the home

### Requirement: Recipe box link behaviour and look
The box link SHALL be reachable with the Tab key and show a visible focus indicator. Without JavaScript, activating it opens `/schedario`. At 1280 pixels wide the box is about 24rem wide and centred. While the pointer hovers the box, the whole image SHALL be slightly darker than at rest (all three layers together, not one part of the drawing). Apart from the opening animation, nothing on the home moves.

#### Scenario: Keyboard (manual)
- **WHEN** the home is opened and Tab is pressed until the box has focus, then Enter is pressed
- **THEN** the box shows a visible focus indicator and Enter opens it as a click does; manual step in `docs/manual-steps.md`

#### Scenario: Without JavaScript (manual)
- **WHEN** JavaScript is disabled in DevTools, the home is reloaded and the box is clicked
- **THEN** `/schedario` opens; manual step in `docs/manual-steps.md`

#### Scenario: Size and look (manual)
- **WHEN** the home is opened at 1280 pixels wide
- **THEN** at 1280 pixels the box is about 24rem wide, centred under the title, and shows the closed box drawing (box and closed lid; the open lid is not visible); nothing moves while the page is idle or the pointer hovers it; manual step in `docs/manual-steps.md`

#### Scenario: Hover (manual)
- **WHEN** the pointer moves onto the box and then away
- **THEN** the whole image, lid and box, gets slightly darker while the pointer is on it and returns to its look at rest afterwards; manual step in `docs/manual-steps.md`

### Requirement: Box opening click
A primary-button click on the box with no modifier key (or Enter on it) SHALL, when JavaScript runs and reduced motion is not asked, play in this order the lid movements ("Box lid animation") and the zoom ("Box zoom"), then navigate to `/schedario` as the link would (one history entry); `/schedario` then appears with no animation of its own. While the animation runs, any further click on the box does nothing and the page shows no scrollbar caused by the zoom.

#### Scenario: Second click (manual)
- **WHEN** the box is clicked again while it is opening
- **THEN** the animation goes on unchanged and `/schedario` is opened once (a single Back returns to the home); manual step in `docs/manual-steps.md`

### Requirement: Box lid animation
The lid SHALL open in about 1 s as one rigid lid turning on its back hinge (the hinge line) in 3D perspective: its front edge comes up, rises well above the top of the closed dome, then leans back until the lid stands open as drawn in `box-lid-open.png`. The outside of the lid (the closed lid's drawing) and its inside (the open lid's drawing) SHALL move together, joined along the front edge. The motion starts and ends exactly on the two drawings, with no jump.

#### Scenario: Open and land (manual)
- **WHEN** the home is opened at 1280 pixels wide and the box is clicked
- **THEN** the lid turns on its back hinge in one continuous motion of about 1 s: the front edge rises well above the dome while the inside of the lid comes into view below it, then the lid leans back and stands open; it looks like one solid lid, never squashed, missing, doubled or mirrored; then the view zooms into the opening; manual step in `docs/manual-steps.md`

#### Scenario: Lid duration (checked on the data)
- **WHEN** `src/lib/home-box.ts` and `src/routes/+page.svelte` are read
- **THEN** `lidMs` is 1000 and is the duration of both lid animations

### Requirement: Box zoom
Then the page SHALL zoom into the opening rectangle of the drawing (about 1.2 s) until it fills the viewport, while a top view of the open box fades in over the last 60% of the zoom and ends in the colours of the `/schedario` box. The image may blur during the zoom, before the top view covers it.

#### Scenario: Open and land (manual)
- **WHEN** the home is opened at 1280 pixels wide and the box is clicked
- **THEN** once the lid stands open ("Box lid animation") the view zooms into the opening (the cards of `box.png` fill the screen, blurred) while the top view fades in, about 2.2 s in all from the click, then `/schedario` shows with no animation of its own and no flash of another colour; manual step in `docs/manual-steps.md`

#### Scenario: Zoom duration (checked on the data)
- **WHEN** `src/lib/home-box.ts` and `src/routes/+page.svelte` are read
- **THEN** `zoomMs` is 1200 and is the duration of both the zoom and the fade of the top view, which stays transparent for the first 40% of it

### Requirement: Box zoom computation
The zoom SHALL be computed by a pure function of `src/lib/home-box.ts`: from the size of the box on screen and the size of the viewport it returns the point of the box to zoom on (the centre of the opening rectangle) and the scale at which the opening fills the viewport, in width and in height.

#### Scenario: Zoom target (checked on the pure function)
- **WHEN** the zoom is computed for a box shown at 384 × 288 px in a viewport of 1280 × 800 px, and for the same box in a viewport of 3000 × 200 px
- **THEN** the point to zoom on is (192, 110.4) in both cases (the centre of the opening, x 600 and y 345 of the 1200 × 900 canvas, scaled to the box), and the scales are about 27.78 (the height of the opening fills the viewport height) and about 10.42 (the width of the opening fills the viewport width)

### Requirement: Box click decision
A click with a modifier key (Ctrl, Cmd, Shift, Alt) or with another button SHALL be left to the browser (e.g. a new tab), with no animation. The decision for a click SHALL be a pure function in `src/lib/home-box.ts` that, from the click's button and modifier keys, whether reduced motion is asked and whether the box is already opening, returns one of: animate, follow the link (no animation), or ignore.

#### Scenario: Click decision (checked on the pure function)
- **WHEN** the decision is computed for: a primary click with no modifier, reduced motion not asked, not opening; the same click while opening; a primary click with Ctrl, with Cmd (meta), with Shift and with Alt; a middle-button click; a primary click with reduced motion asked
- **THEN** the results are, in order: animate; ignore; follow, follow, follow and follow; follow; follow

#### Scenario: Modified click (manual)
- **WHEN** the box is clicked with Cmd (macOS) or Ctrl (other systems), or with the middle button
- **THEN** `/schedario` opens in a new tab and the box on the home does not move; manual step in `docs/manual-steps.md`

### Requirement: Box closed on return
Going Back from `/schedario` SHALL show the home with the box closed and at rest (closed lid shown, open lid hidden), also when the browser restores the page from its cache.

#### Scenario: Back to the home (manual)
- **WHEN** the box is clicked, `/schedario` has shown, and Back is pressed
- **THEN** the home shows with the title and the box closed and at rest; manual step in `docs/manual-steps.md`

### Requirement: Embroidered home title look
The top of the home SHALL show the site name "Ricettario collaborativo" (`siteName`, `src/lib/site.ts`) as the page's only `h1`, read by assistive technology as that exact text. It SHALL look vintage and embroidered in pastel thread: a system font (the serif stack of `src/app.css`) with a stitch effect drawn with inline SVG and/or CSS.

#### Scenario: Title markup
- **WHEN** the home is rendered
- **THEN** it has exactly one `h1`, whose text read by assistive technology is "Ricettario collaborativo"; any decorative drawing inside it is hidden from assistive technology (`aria-hidden="true"`)

#### Scenario: Embroidered look (manual)
- **WHEN** the home is opened at 1280 pixels wide
- **THEN** the title reads as "Ricettario collaborativo" embroidered on the page in pastel thread, with visible stitches, vintage, readable at a glance; manual step in `docs/manual-steps.md`

### Requirement: Home title thread colours and assets
The thread colours SHALL be CSS custom properties named `--thread-<name>` in `src/app.css`, used by the title instead of repeated values. No font file, `@font-face`, image file or `data:` URL SHALL be used by the title; the only images of the home are the three layers of the box drawing.

#### Scenario: Thread colours defined once
- **WHEN** `src/app.css` and the home are read
- **THEN** `src/app.css` defines at least two `--thread-<name>` custom properties, and the home's title uses them through `var(--thread-…)`, with no colour value written in the home's markup or style

#### Scenario: No image and no font file
- **WHEN** `GET /` is requested over HTTP and every stylesheet it links is requested
- **THEN** the HTML has no `img` element outside the box link and no `data:` URL, and no `@font-face` is declared

### Requirement: Box drawing layers
The recipe box SHALL be a drawing in three PNG layers on one canvas, in `src/lib/assets/home/`: `box.png` (the box without its lid, its inside visible), `box-lid.png` (only the lid, closed) and `box-lid-open.png` (only the lid, open, standing up behind the box). The three images SHALL be stacked on the same rectangle, in this order from back to front: the open lid, the box, the closed lid. They are served by the app itself as build assets, never as `data:` URLs.

#### Scenario: Layers in the markup
- **WHEN** `GET /` is requested over HTTP
- **THEN** the box link holds exactly three `img` elements with `alt=""`, in the order open lid, box, closed lid, each with a `src` that is not a `data:` URL and `width="1200"` and `height="900"`; each `src` answers HTTP 200 with `Content-Type: image/png`

### Requirement: Box drawing files
Each file SHALL be a PNG, 1200 × 900 px, 8 bits per channel or per palette index, with a transparent background, either RGBA (colour type 6) or indexed colour with alpha (colour type 3 with a `tRNS` chunk). The files are the human's final drawings (a wooden chest), made outside the project and compressed by palette reduction; replacing a file with a drawing that follows the geometry of "Box drawing geometry" SHALL need no change to the code.

#### Scenario: Files
- **WHEN** `src/lib/assets/home/` is read
- **THEN** it holds `box.png`, `box-lid.png` and `box-lid-open.png`, each a PNG of 1200 × 900 px with a bit depth of 8 and a colour type of 6 (RGBA) or 3 (indexed, with a `tRNS` chunk)

### Requirement: Box drawing geometry
The geometry of the drawing (tolerance ±10 px) SHALL be written once, in `src/lib/home-box.ts`, and the animation relies on it; with the elements of "Box drawing lid and box geometry" it is:
| Element | Position on the canvas (px) |
|---|---|
| Hinge line | horizontal, y 300, x 200–1000: where the closed lid is hinged (its back edge, which may be hidden behind its dome) and the bottom edge of the open lid |

#### Scenario: Geometry written once
- **WHEN** `src/lib/home-box.ts` and `src/routes/+page.svelte` are read
- **THEN** `home-box.ts` exports the canvas size (1200 × 900), the closed lid's top edge (y 140), the hinge line (y 300, x 200–1000), the opening rectangle (x 150, y 300, 900 × 90) and the open lid's top edge (y 58, x 233–967); the home takes the zoom target and the lid motion from that file and writes none of these positions itself

### Requirement: Box drawing lid and box geometry
The rest of the geometry (tolerance ±10 px) SHALL be:
| Element | Position on the canvas (px) |
|---|---|
| Closed lid's top edge | horizontal, y 140: the top of the dome of the closed lid |
| Closed lid's front edge | the bottom edge of the opening (y 390, x 150–1050); only the latch hangs below it |
| Opening | x 150–1050, y 300–390, covered by the closed lid |
| Open lid | between y 45 and the hinge |
| Open lid's top edge | horizontal, y 58, x 233–967: the front edge of the lid once open; only the latch rises above it |
| Body of the box | below the opening, down to y 855 at most |

#### Scenario: Placeholders mark the geometry (manual)
- **WHEN** the three files are opened on a coloured background
- **THEN** `box.png` shows the body of the chest with its opening, `box-lid.png` a domed closed lid covering the opening, hinged on the hinge line and topping out on the closed lid's top edge (y 140), and `box-lid-open.png` an open lid between y 45 and the hinge line whose bottom edge is on the hinge line, all inside the 45 px margin, on a transparent background, with no visible banding or noise from the compression

### Requirement: Box drawing silhouette
The silhouette of the closed lid is domed: it rises above the hinge line up to its top edge, inside the 45 px margin, and reaches down over the opening (the final drawing: y 140–407, x 147–1052). Nothing in `box.png` SHALL stick out of the closed lid's outline (cards and tabs stay below the hinge line), and the drawings keep about 45 px of transparent margin at the canvas edges.

#### Scenario: Placeholders mark the geometry (manual)
- **WHEN** the three files are opened on a coloured background
- **THEN** `box.png` shows the body of the chest with its opening, `box-lid.png` a domed closed lid covering the opening, hinged on the hinge line and topping out on the closed lid's top edge (y 140), and `box-lid-open.png` an open lid between y 45 and the hinge line whose bottom edge is on the hinge line, all inside the 45 px margin, on a transparent background, with no visible banding or noise from the compression

### Requirement: Top view colours from the box
The top view of the open box that fades in at the end of the zoom ("Box zoom") SHALL have the same colours as the `/schedario` box (capability `card-index`, "Card index box colours"): a plain wood-coloured frame (`--box-wood`) around a plain cream inside (`--box-cream`), with no pattern, texture or lines. It uses the two custom properties of `src/app.css` through `var(--box-…)` and its rules write no colour value.

#### Scenario: Top view uses the box colours
- **WHEN** `src/app.css` and `src/routes/+page.svelte` are read
- **THEN** the home's top view uses `var(--box-wood)` for its frame and `var(--box-cream)` for its inside, it has no `repeating-linear-gradient` or other background pattern, and the rules of the top view (its frame and inside) write no `#…` or `rgb(…)` colour value

### Requirement: Top view size
The top view SHALL keep its present frame width and cover the viewport as now; since the colours are the `/schedario` box's, the landing shows no flash of another colour.

#### Scenario: Wood and cream at the end of the zoom (manual)
- **WHEN** the home is opened at 1280 pixels wide and the box is clicked
- **THEN** at the end of the zoom the viewport shows a plain wood-coloured frame around a plain cream inside, without lines, and the landing on `/schedario` shows the same two colours with no flash of another colour; manual step in `docs/manual-steps.md`

### Requirement: Box lid motion computation
The motion SHALL be computed by pure functions of `src/lib/home-box.ts`: from the lid's opening angle and the size of the box on screen, they return for each lid drawing its perspective transform and whether its side faces the viewer. The fully open angle SHALL be derived from the geometry of the drawings, not written as a number. A side that faces away SHALL not be shown.

#### Scenario: Motion starts and ends on the drawings (checked on the pure function)
- **WHEN** the motion is computed for a box shown at 1200 × 900 px, closed (0°) and fully open
- **THEN** the fully open angle is about 144°; at 0° the closed lid's transform leaves every point where it is (±0.01 px); at the fully open angle the open lid's transform does the same

#### Scenario: Front edge path (checked on the pure function)
- **WHEN** the left end of the front edge, (150, 390) in the closed lid's drawing and (233, 58) in the open lid's drawing, is moved by its drawing's transform at 30°, 60°, 90° and 120°, for a box shown at 1200 × 900 px
- **THEN** at each angle both give the same point (±1 px): about (157, 189), (177, 32), (200, -39) and (221, -16), so the edge passes well above the dome's top (y 140) before coming down to y 58

#### Scenario: Hinge stays still (checked on the pure function)
- **WHEN** the points (200, 300) and (1000, 300) of the open lid's drawing are moved by its transform at 30°, 60°, 90° and 120°, for a box shown at 1200 × 900 px
- **THEN** they do not move (±0.01 px)

#### Scenario: Sides shown (checked on the pure function)
- **WHEN** the sides are computed at 0°, 10°, 20°, 50°, 60°, 90° and fully open
- **THEN** the outside is shown at 0°, 10°, 20° and 50° only, and the inside at 20°, 50°, 60°, 90° and fully open only, so at every angle at least one is shown

#### Scenario: Box size (checked on the pure function)
- **WHEN** the point (74.56, 18.56) of the open lid's drawing, the left end of its top edge, is moved by its transform at 90° for a box shown at 384 × 288 px
- **THEN** it lands at about (64, -12.4), the point of the 1200 × 900 px box scaled by 0.32

