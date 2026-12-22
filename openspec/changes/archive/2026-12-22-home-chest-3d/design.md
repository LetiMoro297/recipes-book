## Context

`src/routes/+page.svelte` stacks three images (open lid, box, closed lid) and animates the two lids with Web Animations: `scaleY` to 0 for one, from 0 for the other. Each drawing is already in perspective: the hinge is 800 px wide, the front edge 900, the open lid's top edge 734. So a plain CSS `perspective` + `rotateX` on them would apply perspective twice and would not start or end on the drawings.

Agents have no browser: whatever can be checked must be checked as numbers.

## Goals / Non-Goals

**Goals:**
- One solid lid turning on its hinge, starting and ending exactly on the existing drawings.
- Everything but the final look verifiable by unit tests.

**Non-Goals:**
- Changing the look of the zoom (only its duration changes), the drawings, the link markup or reduced motion.
- A curved 3D dome (see "Two rigid planes").

## Decisions

### One camera recovered from the drawings

A pinhole camera, centred on x 600 and level (vertical picture plane), looks down at the chest. Lengths are in canvas pixels at the front edge; the rim of the box is horizontal and `D` deep. The geometry fixes everything:

| Quantity | From | Value |
|---|---|---|
| Distance camera–front edge | hinge width / front width = 8/9 | 8 `D` |
| Eye level | y 390 at the front, y 300 at the hinge | y -420, i.e. 810 above the rim |
| Fully open angle | open top edge: width 734, y 58 | about 144° |
| Depth `D` | same | about 381 |

This was checked numerically while planning. The one model reproduces the front edge, the hinge and the latch of both drawings, and a dome crest at half depth comes out 847 px wide against about 844 drawn. The drawings are therefore consistent with one real lid, and no redraw is needed.

These values are derived in code from the geometry constants, so a redraw within the geometry needs no other change.

### Two rigid planes, one angle

- **Inside**: the open lid's drawing lies on the plane of the lid's rim (hinge to front edge).
- **Outside**: the closed lid's drawing lies on the plane from the front edge to the dome's crest (y 140, at half depth: about 215 above the rim).

Both planes are fixed to each other and turn together by the same angle around the hinge. They share the front edge, so no gap can open between them. For each angle, a drawing's transform is: lift its pixels to its plane as seen at rest (0° for the closed lid, fully open for the open lid), rotate about the hinge, project again. That is a homography, written as a CSS `matrix3d`.

What the viewer sees:

| Angle | Outside (closed lid) | Inside (open lid) | Front edge |
|---|---|---|---|
| 0° | the drawing as is | edge-on below the hinge, hidden | y 390 |
| about 13° | turning | starts to show | y 300 |
| 30° | above the front edge | below the front edge | y 189 |
| about 57° | becomes edge-on, then hidden | shown | y 45 |
| about 97° | hidden | shown | y -41 (highest) |
| about 144° | hidden | the drawing as is | y 58 |

The two pictures never overlap apart from the latch, so the present stacking order is right and the markup stays as it is.

Alternatives rejected:
- CSS `perspective` with `rotateX`: double perspective, as above; it would jump at both ends.
- Slicing the closed lid into strips over a curved dome: many extra elements and one `img` rule broken, for a difference visible only in the first part of the motion. It is the next step if the human finds the outside too flat.
- WebGL or a 3D library: a runtime dependency for two planes.

### Interfaces in `src/lib/home-box.ts`

- Geometry: `hingeY` becomes the whole hinge line (y and x range); the open lid's top edge is added; `lidTopY` stays; the closed front edge is the bottom of `opening`.
- `lidOpenAngle`: the derived fully open angle.
- A pure function from (angle, box size on screen) to, for each lid, `{ transform, shown }`. Like `zoomTarget` it works in the box's own pixels, for a transform origin at the top left corner.
- `lidPhases` is removed; `lidMs` becomes 1000 and `zoomMs` 1200 (see "Pace").

### Playing it

- The page builds, on click, one list of keyframes per lid, at equal angle steps of at most 3° from 0 to `lidOpenAngle`, and plays both with the same duration and the same `ease-in-out` on the whole animation. Close steps matter: browsers interpolate `matrix3d` by decomposing it, which is only right between near matrices.
- Web Animations stay (not `requestAnimationFrame`), so `reset()` still cancels everything and restores the CSS at rest.
- `shown` drives `visibility`, not `opacity`: a side is hidden when it is edge-on, so nothing fades. At rest, the CSS hides the open lid with `visibility: hidden` instead of `scaleY(0)`.
- `transform-origin` is `0 0` for both lids; the CSS no longer repeats any position of the geometry.
- Each lid image is clipped (`clip-path`) to its drawing, with the 10 px tolerance. The empty part of the canvas lies on the same plane and would otherwise be projected to huge sizes or behind the camera. The clip values come from the geometry too.
- At its highest the latch reaches about y -61, 20 px above the box at 24rem: inside the title's 1.5rem margin. Nothing must clip it.

### Pace

The human previewed the motion at 0.5 s for the lid and 0.7 s for the zoom: the 3D lid is approved, the pace is too fast. The lid now takes 1 s and the zoom 1.2 s, 2.2 s from the click to the card index. Only `lidMs` and `zoomMs` change: the easings stay, and the fade keeps its proportion because its start is a fraction (0.4) of `zoomMs`. The angle steps stay at most 3°: they depend on the angle, not on the time.

### Preview by the human

The human judges the motion before integration, after the evaluation:

1. In this change's worktree, `npm run site`, then click the box.
2. To look closely: Chrome DevTools, Animations panel, playback at 10%.

If only the pace is wrong, `lidMs`, `zoomMs` and the easings are the values to change. If the outside looks too flat, the strips above are a new decision for the human. The preview is not a task: it belongs to the human, not to the Generator.

## Risks / Trade-offs

- [The look cannot be tested by agents] → the path is tested as numbers; the preview decides before integration.
- [The dome is flat while it turns] → it is on screen only up to about 57°, and matches the drawing exactly at rest.
- [`home-add-button` edits the same page and docs] → this change touches only the lid's script, its two CSS rules and the lid sentences of the docs.
