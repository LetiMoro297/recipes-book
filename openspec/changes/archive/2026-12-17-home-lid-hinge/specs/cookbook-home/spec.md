## MODIFIED Requirements

### Requirement: Opening the box
A primary-button click on the box with no modifier key (or Enter on it) SHALL, when JavaScript runs and reduced motion is not asked: open the lid (about 0.5 s in total) as one continuous motion in 2D, with no flipped image, as a lid turning on its back hinge: the closed lid collapses upward onto its top edge, which stays where it is, so that its front edge rises and goes back and the top of its dome never moves down; while the closed lid is still withdrawing, the open lid already rises from the hinge line (the back edge of the box) up to its full height. The two movements overlap, so the lid never disappears. Then zoom into the opening rectangle of the drawing (about 0.7 s) until it fills the viewport, while a top view of the open box fades in and ends in the colours of the `/schedario` box; then navigate to `/schedario` as the link would (one history entry). `/schedario` then appears with no animation of its own. The image may blur during the zoom, before the top view covers it. While the animation runs, any further click on the box does nothing and the page shows no scrollbar caused by the zoom. A click with a modifier key (Ctrl, Cmd, Shift, Alt) or with another button is left to the browser (e.g. a new tab), with no animation. Going Back from `/schedario` SHALL show the home with the box closed and at rest (closed lid shown, open lid hidden), also when the browser restores the page from its cache.

The decision for a click SHALL be a pure function in `src/lib/home-box.ts` that, from the click's button and modifier keys, whether reduced motion is asked and whether the box is already opening, returns one of: animate, follow the link (no animation), or ignore. The zoom SHALL be computed by a pure function of `src/lib/home-box.ts` too: from the size of the box on screen and the size of the viewport it returns the point of the box to zoom on (the centre of the opening rectangle) and the scale at which the opening fills the viewport, in width and in height. The timing of the two lid movements SHALL be written once in `src/lib/home-box.ts` (`lidPhases`): for each lid, when it starts and ends as a fraction of the lid's total time.

#### Scenario: Click decision (checked on the pure function)
- **WHEN** the decision is computed for: a primary click with no modifier, reduced motion not asked, not opening; the same click while opening; a primary click with Ctrl, with Cmd (meta), with Shift and with Alt; a middle-button click; a primary click with reduced motion asked
- **THEN** the results are, in order: animate; ignore; follow, follow, follow and follow; follow; follow

#### Scenario: Zoom target (checked on the pure function)
- **WHEN** the zoom is computed for a box shown at 384 × 288 px in a viewport of 1280 × 800 px, and for the same box in a viewport of 3000 × 200 px
- **THEN** the point to zoom on is (192, 110.4) in both cases (the centre of the opening, x 600 and y 345 of the 1200 × 900 canvas, scaled to the box), and the scales are about 27.78 (the height of the opening fills the viewport height) and about 10.42 (the width of the opening fills the viewport width)

#### Scenario: Lid phases overlap (checked on the data)
- **WHEN** `lidPhases` in `src/lib/home-box.ts` is read
- **THEN** the closed lid's phase starts at 0, the open lid's phase ends at 1, each phase starts before it ends, and the open lid's phase starts before the closed lid's phase ends (the two overlap, so there is no moment without a lid)

#### Scenario: Open and land (manual)
- **WHEN** the home is opened at 1280 pixels wide and the box is clicked
- **THEN** the lid turns on its back hinge in one continuous motion of about 0.5 s: the front edge of the closed lid rises and goes back while the top of its dome stays put and never moves down, the open lid already rises from the back edge of the box while the closed lid withdraws, and at no moment is the lid missing; then the view zooms into the opening (the cards of `box.png` fill the screen, blurred) while the top view fades in, about 1.2 s in all, then `/schedario` shows with no animation of its own and no flash of another colour; manual step in `README.md`

#### Scenario: Second click (manual)
- **WHEN** the box is clicked again while it is opening
- **THEN** the animation goes on unchanged and `/schedario` is opened once (a single Back returns to the home); manual step in `README.md`

#### Scenario: Back to the home (manual)
- **WHEN** the box is clicked, `/schedario` has shown, and Back is pressed
- **THEN** the home shows with the title and the box closed and at rest; manual step in `README.md`

#### Scenario: Modified click (manual)
- **WHEN** the box is clicked with Cmd (macOS) or Ctrl (other systems), or with the middle button
- **THEN** `/schedario` opens in a new tab and the box on the home does not move; manual step in `README.md`

### Requirement: Box drawing
The recipe box SHALL be a drawing in three PNG layers on one canvas, in `src/lib/assets/home/`: `box.png` (the box without its lid, its inside visible), `box-lid.png` (only the lid, closed) and `box-lid-open.png` (only the lid, open, standing up behind the box). Each file SHALL be a PNG, 1200 × 900 px, 8 bits per channel or per palette index, with a transparent background, either RGBA (colour type 6) or indexed colour with alpha (colour type 3 with a `tRNS` chunk). The files are the human's final drawings (a wooden chest), made outside the project and compressed by palette reduction; replacing a file with a drawing that follows the geometry below SHALL need no change to the code. The geometry (tolerance ±10 px) is written once, in `src/lib/home-box.ts`, and the animation relies on it:

| Element | Position on the canvas (px) |
|---|---|
| Closed lid's top edge | horizontal, y 140: the top of the dome of the closed lid, the line the closed lid collapses onto when it opens |
| Hinge line | horizontal, y 300, x 200–1000: where the closed lid is hinged (its back edge, which may be hidden behind its dome) and the bottom edge of the open lid |
| Opening | x 150–1050, y 300–390, covered by the closed lid |
| Open lid | between y 45 and the hinge |
| Body of the box | below the opening, down to y 855 at most |

The silhouette of the closed lid is domed: it rises above the hinge line up to its top edge, inside the 45 px margin, and reaches down over the opening (the final drawing: y 140–407, x 147–1052). Nothing in `box.png` SHALL stick out of the closed lid's outline (cards and tabs stay below the hinge line), and the drawings keep about 45 px of transparent margin at the canvas edges. The three images SHALL be stacked on the same rectangle, in this order from back to front: the open lid, the box, the closed lid. They are served by the app itself as build assets, never as `data:` URLs.

#### Scenario: Files
- **WHEN** `src/lib/assets/home/` is read
- **THEN** it holds `box.png`, `box-lid.png` and `box-lid-open.png`, each a PNG of 1200 × 900 px with a bit depth of 8 and a colour type of 6 (RGBA) or 3 (indexed, with a `tRNS` chunk)

#### Scenario: Geometry written once
- **WHEN** `src/lib/home-box.ts` is read
- **THEN** it exports the canvas size (1200 × 900), the closed lid's top edge (y 140), the hinge line (y 300) and the opening rectangle (x 150, y 300, 900 × 90), and the home reads the zoom target from them

#### Scenario: Layers in the markup
- **WHEN** `GET /` is requested over HTTP
- **THEN** the box link holds exactly three `img` elements with `alt=""`, in the order open lid, box, closed lid, each with a `src` that is not a `data:` URL and `width="1200"` and `height="900"`; each `src` answers HTTP 200 with `Content-Type: image/png`

#### Scenario: Placeholders mark the geometry (manual)
- **WHEN** the three files are opened on a coloured background
- **THEN** `box.png` shows the body of the chest with its opening, `box-lid.png` a domed closed lid covering the opening, hinged on the hinge line and topping out on the closed lid's top edge (y 140), and `box-lid-open.png` an open lid between y 45 and the hinge line whose bottom edge is on the hinge line, all inside the 45 px margin, on a transparent background, with no visible banding or noise from the compression
