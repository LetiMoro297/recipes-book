## Context

- `src/routes/+page.svelte` animates the lids with Web Animations: the closed lid `scaleY(1 → 0)` then, after it, the open lid `scaleY(0 → 1)`, both with `transform-origin` on the hinge line (y 300 of the canvas, written in the page's CSS and as `hingeY` in `src/lib/home-box.ts`). The closed lid's dome (top at y 140, above the hinge) therefore sinks down to y 300 while shrinking, and between the two steps nothing of the lid is visible.
- The final drawings (measured by the human): closed lid y 140–407, x 147–1052; open lid y 45–299; box y 300–835.

## Goals / Non-Goals

**Goals:**
- The lid seems to turn on the back hinge: front edge rising and going back, top of the dome never moving down, never a moment without a lid.
- One continuous motion of about 0.5 s, in 2D, with the existing zoom untouched.

**Non-Goals:**
- A true 3D rotation (perspective, skew, a flipped image): the human wants 2D.
- Changing the zoom, the click decision, reduced motion, the Back behaviour or the drawings.

## Decisions

### The closed lid collapses onto its top edge

The closed lid keeps `scaleY(1 → 0)`, but its `transform-origin` moves from the hinge line to its top edge (y 140, `lidTopY`). With the origin at the top, the top of the dome stays still while the front edge (y 407) travels up to it: seen from the front, the front edge rises and goes back. With the origin at the hinge line (today) the dome would travel down to y 300, which the human excluded.

Why `scaleY` and not a rotation or skew: a rotation of the flat drawing would be a 2D tilt, not a lid turning on its back edge; a 3D rotation needs perspective and a flipped image, and the human wants it flat and simple. Foreshortening by `scaleY` is what the previous version already did; only the anchor changes.

### The open lid rises from the hinge line, overlapping

The open lid keeps `scaleY(0 → 1)` with its origin on the hinge line (y 300, its bottom edge): it rises from the back edge of the box up to y 45. It starts while the closed lid is still withdrawing: the two animations run on the same timeline, the closed lid in the first part, the open lid in the last, with an overlap in the middle. At any moment the closed lid is still on screen or the open lid already is, so the lid never disappears; the eye reads one lid turning.

### Timing written once, checkable by a test

`src/lib/home-box.ts` exports `lidPhases`: for each lid, when it starts and ends as a fraction of `lidMs` (0 to 1): the closed lid `{ from: 0, to: 0.6 }`, the open lid `{ from: 0.3, to: 1 }`. The page turns them into `delay` and `duration` of the two animations (both `fill: 'forwards'`, the closed lid `ease-in`, the open lid `ease-out`). They are starting values: whether the motion looks right is the human's by-eye check (README, "Open and land"); tuning them changes only these numbers. A unit test checks what can be checked: the motion starts with the closed lid at 0 and ends with the open lid at 1, and the open lid starts before the closed lid ends (the overlap, hence no moment without a lid). `lidMs` stays 500 and the zoom starts when both are done, as now.

### Closed lid's top edge in the geometry

`lidTopY = 140` (tolerance ±10) next to `hingeY`, and a row in the "Box drawing" table. The CSS of the page writes the two origins as `calc(<y> / 900 * 100%)`, as it already does for the hinge; a comment points to `home-box.ts`. The spec's sentence "the closed lid's top edge is not part of the geometry" is removed.

## Risks / Trade-offs

- The look of the motion cannot be tested: only the human can judge it. Mitigation: the timing is two numbers in one place, and the manual step says what to look for (front edge rising, dome top still, never a gap).
- If a future redraw moves the dome's top, `lidTopY` and the CSS origin must follow; the "Box drawing" table and README's redraw notes say so.
