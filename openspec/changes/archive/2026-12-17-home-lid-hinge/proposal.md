## Why

The lid animation was written for placeholders: the closed lid shrinks onto the hinge line (its dome sinks down), and only then the open lid grows up from it, so for a moment the lid is gone. With the final drawings it looks wrong. The human wants the lid to turn on its back hinge: its front edge rises and goes back, the top of the dome never moves down, and the lid never disappears.

## What Changes

- The closed lid no longer shrinks onto the hinge line: it collapses upward onto its own top edge (y 140), which stays where it is, so its front edge rises and goes back and the top of the dome never moves down.
- The open lid rises from the hinge line (the back edge of the box) while the closed lid is still withdrawing: the two phases overlap, so some part of the lid is always visible. One continuous motion of about 0.5 s (`lidMs`, unchanged). Still 2D, no flipped image. The zoom is unchanged.
- The geometry gains the closed lid's top edge (y 140): `lidTopY` in `src/lib/home-box.ts`, a row in the "Box drawing" table. The drawings already fit it (measured: closed lid y 140–407, x 147–1052; open lid y 45–299; box y 300–835).
- The timing of the two phases is written once in `src/lib/home-box.ts` (`lidPhases`), so a unit test can check that they overlap.
- `README.md` follows: geometry of the closed lid, the manual step "Open and land".

Out of scope: the zoom and the top view, the click decision, the reduced-motion and Back behaviour, the drawings, the colours of other pages, a 3D rotation (the lid stays a 2D scale, no perspective).

## Dependencies

`home-box-artwork` (integrated and archived: the final drawings and the main spec of `cookbook-home`). Nothing depends on this change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `cookbook-home`: "Opening the box" (how the lid opens), "Box drawing" (the closed lid's top edge is part of the geometry; the lid's extent).

## Impact

- Changed: `src/lib/home-box.ts` and `src/lib/home-box.test.ts` (`lidTopY`, `lidPhases`), `src/routes/+page.svelte` (the lid animations and the closed lid's transform origin), `README.md`.
- No new dependency, no new ADR: it is the look of an animation, not a product decision whose reason the code cannot show.
