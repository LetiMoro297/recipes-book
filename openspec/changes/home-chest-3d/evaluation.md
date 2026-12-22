## Iteration 1 — 2026-12-22 — PASS

### Alignment
Proposal, delta spec, design and tasks agree with each other. The delta replaces or removes every main-spec text about the 2D motion (lid animation, lid timing, zoom scenario, geometry). It is consistent with ADR 0003, since reduced motion is unchanged.

### Checks run
| Command | Result |
|---|---|
| `openspec validate home-chest-3d --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 776/776 passed |
| `npm run test:e2e -- e2e/home.spec.ts` | 6/6 passed |
| Own script: all 50 keyframes applied to the three PNGs | see below |

The script results:
- The clip removes no pixel with alpha above 16 from either lid drawing.
- Every shown frame has a positive `w` over its opaque pixels.
- The lids stay within x 147–1050 and reach y −60 at the highest.
- In 12 rendered frames the lid looked solid, never mirrored, doubled or missing, and ended on the open drawing.

### Completeness
Tasks: 9/9. Requirements: 5/5 (4 modified, 1 added); "Box lid timing" is removed, with no `lidPhases` left in `src/`.

### Scenarios
Code is in `src/lib/home-box.ts` and tests in `src/lib/home-box.test.ts` unless stated.

| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Box lid animation | Open and land (manual) | Yes, apart from the look in a real browser | `src/routes/+page.svelte:40-54`; `docs/manual-steps.md:94` |
| Box zoom | Open and land (manual) | Yes, zoom code unchanged | `src/routes/+page.svelte:56-80`; same manual step |
| Box drawing geometry | Geometry written once | Yes | `:31-35`; no geometry position in the page's script or CSS; test `:45` |
| Box drawing lid and box geometry | Placeholders mark the geometry (manual) | Yes | drawings unchanged; opaque bounds y 140–407 (closed), 45–299 (open) |
| Box lid motion computation | Motion starts and ends on the drawings | Yes | `:81`, `:138`; test `:67` (144.02°) |
| | Front edge path | Yes | `:101`; test `:84` |
| | Hinge stays still | Yes | `:101`; test `:84` |
| | Sides shown | Yes | `:129`; test `:100` |
| | Box size | Yes | `:101`; test `:114` |

The unchanged requirements still hold. `reset()` cancels all animations and the CSS hides the open lid at rest. Reduced motion and second clicks are still decided by `boxClick`.

### Quality
The code follows `design.md` and the conventions. It adds no dependency, leaves no dead code and stays in scope. The README and manual steps are updated.

### Blocking findings
None.

### Non-blocking notes
1. `src/lib/home-box.ts:37`: `latchHeight` is part of the geometry the clip relies on, but the spec's geometry tables give no latch size. A redraw with a latch more than 28 px past the lid edge would be clipped during the motion, although "Box drawing files" promises no code change for a conforming redraw. The current latches fit.
2. `src/lib/home-box.ts:37`: `latchHeight` is exported but used only in this file.
3. `src/lib/home-box.ts:153`: no test covers `lidClip`. A test that both clips contain the drawings' geometry plus the latch would guard it.
4. `src/routes/+page.svelte:50`: in the step where a side turns hidden, `steps(1)` also freezes its transform while the other side keeps moving. For the closed lid, near 57°, it is almost edge-on, so this should be hard to see. Check it in the preview at 10% speed.
5. My frames come from my own rasterizer, not a browser. They do not check how the browser interpolates `matrix3d` between keyframes, so the human's preview is still needed.

