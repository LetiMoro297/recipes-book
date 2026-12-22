## MODIFIED Requirements

### Requirement: Reduced motion on the home
When the device asks for reduced motion (`prefers-reduced-motion: reduce`, ADR 0003), nothing on the home SHALL move: a click on the box goes straight to `/schedario`, with no lid opening and no zoom.

#### Scenario: Reduced motion (manual)
- **WHEN** reduced motion is emulated in DevTools (Rendering, `prefers-reduced-motion: reduce`) and the box is clicked
- **THEN** `/schedario` opens at once, with no movement on the home; manual step in `docs/manual-steps.md`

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
The lid SHALL open (about 0.5 s in total) as one continuous motion in 2D, with no flipped image, as a lid turning on its back hinge: the closed lid collapses upward onto its top edge, which stays where it is, so that its front edge rises and goes back and the top of its dome never moves down; while the closed lid is still withdrawing, the open lid already rises from the hinge line (the back edge of the box) up to its full height.

#### Scenario: Open and land (manual)
- **WHEN** the home is opened at 1280 pixels wide and the box is clicked
- **THEN** the lid turns on its back hinge in one continuous motion of about 0.5 s: the front edge of the closed lid rises and goes back while the top of its dome stays put and never moves down, the open lid already rises from the back edge of the box while the closed lid withdraws, and at no moment is the lid missing; then the view zooms into the opening (the cards of `box.png` fill the screen, blurred) while the top view fades in, about 1.2 s in all, then `/schedario` shows with no animation of its own and no flash of another colour; manual step in `docs/manual-steps.md`

### Requirement: Box zoom
Then the page SHALL zoom into the opening rectangle of the drawing (about 0.7 s) until it fills the viewport, while a top view of the open box fades in and ends in the colours of the `/schedario` box. The image may blur during the zoom, before the top view covers it.

#### Scenario: Open and land (manual)
- **WHEN** the home is opened at 1280 pixels wide and the box is clicked
- **THEN** the lid turns on its back hinge in one continuous motion of about 0.5 s: the front edge of the closed lid rises and goes back while the top of its dome stays put and never moves down, the open lid already rises from the back edge of the box while the closed lid withdraws, and at no moment is the lid missing; then the view zooms into the opening (the cards of `box.png` fill the screen, blurred) while the top view fades in, about 1.2 s in all, then `/schedario` shows with no animation of its own and no flash of another colour; manual step in `docs/manual-steps.md`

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

### Requirement: Top view size
The top view SHALL keep its present frame width and cover the viewport as now; since the colours are the `/schedario` box's, the landing shows no flash of another colour.

#### Scenario: Wood and cream at the end of the zoom (manual)
- **WHEN** the home is opened at 1280 pixels wide and the box is clicked
- **THEN** at the end of the zoom the viewport shows a plain wood-coloured frame around a plain cream inside, without lines, and the landing on `/schedario` shows the same two colours with no flash of another colour; manual step in `docs/manual-steps.md`
