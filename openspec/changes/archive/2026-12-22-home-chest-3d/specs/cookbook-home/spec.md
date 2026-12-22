## MODIFIED Requirements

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

## ADDED Requirements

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

## REMOVED Requirements

### Requirement: Box lid timing
**Reason**: the lid is no longer two overlapping squash movements; one opening angle drives both drawings ("Box lid motion computation"), so there are no phases to overlap.
**Migration**: `lidPhases` is deleted from `src/lib/home-box.ts`; the total time stays in `lidMs`.
