## Why

The lid of the home chest opens by squashing one flat drawing while stretching another. The human rejected this 2D motion twice: it does not look like a lid turning on its hinge.

## What Changes

- The lid opens as one rigid object in real 3D perspective: it turns on its back hinge (y 300), its front edge rises well above the dome, then leans back until it stands open exactly as drawn (up to y 45). It still takes about 0.5 s.
- The position of both lid drawings at every moment comes from one opening angle, computed by a pure function in `src/lib/home-box.ts`. It replaces the two overlapping squash phases (`lidPhases`).
- The front edge of the closed lid and the top edge of the open lid join the written geometry of the drawings.
- `README.md` (redraw notes) and `docs/manual-steps.md` follow the new motion.

Dependencies on other changes: none. `home-add-button`, in parallel, also edits the home page; this change leaves the requirements on the home's content and on the link markup untouched.

Out of scope:
- the zoom, the top view, the click decision, reduced motion and the Back behaviour;
- the three drawings and the markup of the box link;
- the "Aggiungi" button (`home-add-button`).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `cookbook-home`: the lid turns in 3D instead of being squashed in 2D; its motion is computed from one angle; the geometry gains the edges the motion needs.

## Impact

- Code: `src/lib/home-box.ts`, `src/lib/home-box.test.ts`, `src/routes/+page.svelte`.
- Docs: `README.md`, `docs/manual-steps.md`.
- No new dependency, no new asset.
- The human previews the motion before integration (see `design.md`, "Preview by the human").
