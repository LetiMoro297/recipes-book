# Evaluation: home-lid-hinge

## Iteration 1 — 2026-12-17 — PASS

### Alignment
- The proposal, design, tasks and delta spec agree with each other.
- The delta spec modifies two requirements, "Opening the box" and "Box drawing". Each is a full restatement of the main-spec requirement, so nothing is dropped. The Click decision, Zoom target, Second click, Back to the home and Modified click scenarios are unchanged.
- The old main-spec sentences ("two steps on the hinge line, the closed lid shrinks up to the hinge line" and "the closed lid's top edge is not part of the geometry") are replaced, so the delta contradicts no remaining main-spec text.
- No ADR is concerned, and the proposal says why none is needed.

### Checks run
| Command | Result |
|---|---|
| `openspec validate home-lid-hinge --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 39 files, 398 tests pass (includes `home-box.test.ts` and `routes/page.test.ts`) |
| `npm run test:e2e -- e2e/home.spec.ts` | 6/6 pass |
| Pixel bounding box of the three PNGs (alpha > 20), measured with `sharp` | closed lid x 147–1052, y 140–407; open lid x 198–1001, y 45–299; box y 300–825 |
| `git status` after all runs | clean |

### Completeness
Tasks: 7/7 (1.1, 1.2, 2.1, 2.2, 3.1, 4.1). Requirements: 2/2 modified requirements implemented.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Opening the box | Click decision | yes | `boxClick` is unchanged; test in `src/lib/home-box.test.ts` |
| Opening the box | Zoom target | yes | `zoomTarget` is unchanged; test in `src/lib/home-box.test.ts` |
| Opening the box | Lid phases overlap | yes | `lidPhases` is `{closed: 0–0.6, open: 0.3–1}` at `home-box.ts:35`; test "overlaps the two lid phases…" at `home-box.test.ts:43` |
| Opening the box | Open and land (manual) | implemented, not seen | `+page.svelte:32-50`: both animations start together, with `delay` and `duration` taken from `lidPhases` and `lidMs`; the closed lid uses `ease-in` and the open lid `ease-out`, both with `fill: 'forwards'`. The closed lid's origin is y 140 (`+page.svelte:190`), the open lid's is y 300 (`+page.svelte:194`). The zoom starts after `Promise.all`. The README step is rewritten. The look needs the human's by-eye check. |
| Opening the box | Second click, Back, Modified click | yes | `opening` guard, `reset()` and the click decision are untouched |
| Box drawing | Files | yes | e2e and unit tests pass; the drawings are unchanged |
| Box drawing | Geometry written once | yes | `lidTopY = 140` is exported (`home-box.ts:33`) and checked at `home-box.test.ts:37`; the other geometry is unchanged |
| Box drawing | Layers, Placeholders (manual) | yes | the measured drawing extents above fit the table within ±10 px, and the drawings are unchanged |

### Quality
- The code follows `design.md`.
- The `phase()` helper is small and readable, and nothing is dead or duplicated.
- The change stays in scope: only `home-box.ts`, its test, `+page.svelte` and `README.md` changed (plus the change's own artifacts).
- With `fill: 'forwards'` only, the open lid's delayed start leaves it at its CSS `scaleY(0)` until its phase begins. That is correct.
- The README follows the spec: the geometry sentence names `lidTopY` and the "Open and land" step is rewritten.

### Blocking findings
None.

### Non-blocking notes
1. `src/routes/+page.svelte:193-199`: the CSS now has two consecutive `.open-lid` rules (`transform-origin`, then `transform: scaleY(0)`). They could be one rule. This is cosmetic.
2. `README.md:18`: the sentence about `lidTopY` and `hingeY` is a single very long line, while the neighbouring lines wrap at about 110 characters. Prettier accepts it.
3. I could not see the lid motion, because the sandbox has no browser to look at it. The manual step in the README is the human's check. `lidPhases` holds the starting timings, and tuning them touches only those numbers.
4. Task 1.2 asks to check that the new test fails when there is a gap between the phases. I could not verify that, because I never modify anything. The assertion `open.from < closed.to` does catch a gap by its logic.
