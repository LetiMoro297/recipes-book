# Evaluation: home-box-artwork

## Iteration 1 — 2026-12-17 — FAIL

### Alignment
- The proposal, delta spec, design and tasks agree with each other. The delta spec modifies only "Box drawing", and its scenario names match the main spec.
- No ADR is affected.
- One problem remains: the delta spec's manual scenario says the closed lid's back edge is on the hinge line, and the final drawing does not satisfy that (finding 1).

### Checks run
| Command | Result |
|---|---|
| `openspec validate home-box-artwork --strict` | valid |
| `npm run lint` | OK (0 errors) |
| `npm run format:check` | OK |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 397/397 on four of five runs. The first run had 1 failure in a test that uses `tempDir()` (output cut off, test not identified); it did not reproduce in four reruns. |
| `npm run test:e2e -- e2e/home.spec.ts` | 6/6 pass |
| `npm run build` | OK; no `sharp` in `build/` or `.svelte-kit/output` |
| `@img/sharp-linux-*` in `package-lock.json` | present (x64, arm64, musl variants and others) |
| Geometry measured with `sharp` on the originals and the committed files | see Quality |
| Look at the three layers on a coloured background, with hinge, opening and margin drawn on top | done |
| Look at `.cache/home-box/comparison.png` | no banding or noise visible |

### Completeness
Tasks: 10/10 ticked and done. Requirements: 0/1: the "Box drawing" requirement is only partly implemented (finding 1).

### Scenarios
| Requirement | Scenario | Satisfied | Evidence |
|---|---|---|---|
| Box drawing | Files | yes | `src/lib/home-box.test.ts:48-63` accepts colour type 6, or 3 with a `tRNS` chunk. The committed files are 1200×900, depth 8, colour type 3 (IHDR bytes `08 03`) and are listed in the test. |
| Box drawing | Geometry written once | yes | `src/lib/home-box.ts` is unchanged; the existing test passes. |
| Box drawing | Layers in the markup | yes | e2e `home.spec.ts:27` passes. |
| Box drawing | Placeholders mark the geometry (manual) | **no** | Closed lid: see finding 1. The rest is fine: `box.png` top y 300, body bottom y 835, margins ≥ 60 px; open lid y 45–299; compression leaves no visible banding or noise. |

### Quality
- **Script:** `scripts/compress-home-box.ts` follows design.md. It takes `<source-dir>` and an optional `--lossless`, prints sizes, and writes only into `src/lib/assets/home/`. `sharp` is used only from `scripts/` and is a dev dependency.
- **Size:** 90 / 92 / 204 KB against 259 / 335 / 683 KB for the originals, and 5–7 KB for the old placeholders.
- **Measured geometry** (alpha > 8, committed files; the originals measure the same within 1 px):

  | File | Opaque bounding box | Notes |
  |---|---|---|
  | `box.png` | x 73–1139, y 300–835 | margins L 73, T 300, R 60, B 64; top is exactly on the hinge line |
  | `box-lid-open.png` | x 198–1001, y 45–299 | bottom edge on the hinge line |
  | `box-lid.png` | x 147–1052, y **140**–407 | domed lid; covers the opening (x 150–1050, y 300–390) |

- **`src/project.test.ts:67`:** the regex went from `\bopen\b` to `['"]open['"]`. This is outside the plan, but it is needed: the new script's file names contain "…-open.png", which the old regex matched. The new regex still enforces the intent.
- **Docs:** `README.md` is consistent with the change.

### Blocking findings
1. [spec] `src/lib/assets/home/box-lid.png` — the closed lid's silhouette starts at y 140, 160 px above the hinge line y 300. The "Box drawing" requirement and the manual scenario "Placeholders mark the geometry (manual)" say the closed lid's back edge is on the hinge line, with a tolerance of ±10 px. The previous placeholder had it at y 300. The final drawing is a domed lid whose top edge is at y 140.
   - Task 2.1 and design.md's "Geometry check comes first" say to stop and ask when a drawing does not fit by more than the tolerance. The human chooses between adapting the geometry and retouching the drawing. The Generator committed instead of asking, and the repository holds no record of a human decision.
   - The consequence is the animation described in the main spec ("the closed lid shrinks up to the hinge line", `src/routes/+page.svelte:32`). A lid spanning y 140–407 scaled about y 300 shrinks to a line on the hinge, as before. The visible effect (the dome top at y 140 versus the hinge) is the human's call.
   - To reproduce: measure the alpha bounding box of `box-lid.png` with `sharp`, or open it on a coloured background with a line at y 300.
   - What to do: the Orchestrator asks the human whether "back edge on the hinge" means the physical, hidden hinge or the visible silhouette. If the human accepts the dome, the Planner rewrites the requirement and scenario to say so. Otherwise the drawing is retouched.

### Non-blocking notes
- The first `test:unit` run had one failure in a test that uses `tempDir()` (output cut off, test not identified). I could not reproduce it in four reruns, so I judged it flaky and not caused by this change.
- Task 4.1 asks to check that the "Files" test fails on a file of another size or colour type. I did not run that check, and the repository cannot record it.
- `scripts/compress-home-box.ts:6` names the leftover arguments `flags`, but they are any extra positionals. This is cosmetic, because they trigger the usage message.
- The right margin of `box.png` is 60 px and the bottom is 64 px, both ≥ 45 px, so within the rule.

## Iteration 2 — 2026-12-17 — PASS

### Alignment
- The proposal, delta spec, design and tasks agree with each other, with the main `cookbook-home` requirement "Box drawing" and with the ADRs.
- The delta spec only modifies "Box drawing". It keeps the scenario names and adds no duplicate requirement.
- `openspec validate home-box-artwork --strict` passes.

### Checks run
| Command | Result |
|---|---|
| `openspec validate home-box-artwork --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 39 files, 397 tests pass |
| `npm run test:e2e -- e2e/home.spec.ts` | 6 of 6 pass |
| `npm run build` | ok; no `sharp` in `build/` or `.svelte-kit/output` |
| `file src/lib/assets/home/*.png` | all three are 1200 × 900, 8-bit colormap |
| `git status` after my runs | clean |

### Completeness
Tasks: 10/10. Requirements: 1/1 (the modified "Box drawing").

### Scenarios
| Requirement | Scenario | Satisfied | Evidence |
|---|---|---|---|
| Box drawing | Files | yes | The three PNGs are 1200 × 900, bit depth 8, colour type 3. `src/lib/home-box.test.ts:50-64` checks size, depth, colour type 6 or 3, and a `tRNS` chunk for type 3. |
| Box drawing | Geometry written once | yes | `src/lib/home-box.ts` is unchanged apart from one comment. The existing test at `home-box.test.ts:~30-37` passes. |
| Box drawing | Layers in the markup | yes | `e2e/home.spec.ts:27` and `:75` pass. The build has no `data:` URL. |
| Box drawing | Final drawings fit the geometry (manual) | yes | Measured alpha bounding boxes, with alpha above 8 counted as non-transparent: |

- `box.png`: x 73–1139, y 300–835. Nothing sits above the hinge line, the body ends above y 855, and the margin is at least 60 px.
- `box-lid.png`: x 147–1052, y 140–407. It covers the opening (x 150–1050, y 300–390) within ±10 px, and its dome rises above the hinge inside the canvas.
- `box-lid-open.png`: x 198–1001, y 45–299. Its bottom edge is on the hinge line and its top is at y 45.

I also read `.cache/home-box/comparison.png`. It shows the original and compressed layers side by side, with zoomed details. The compressed layers show no visible banding or noise, the transparency is intact, and the edges are clean.

### Quality
- The script is minimal (24 lines) and follows `design.md`. It reads the originals from the source directory, writes only into `src/lib/assets/home/`, prints sizes before and after, and supports `--lossless`.
- `sharp` is a dev dependency only. `scripts/` is its only importer, and the build output has no trace of it. `package-lock.json` lists `@img/sharp-linux-x64` and the matching libvips package.
- `.cache/` is git-ignored and no original is committed.
- The README is updated: the placeholder wording is gone, the redraw procedure is explained, and the manual scenario "Final drawings fit the geometry" is added.
- The three PNGs shrank from about 5–7 KB to 90–204 KB each, because they are now the final drawings.

### Blocking findings
None.

### Non-blocking notes
1. `src/project.test.ts:67` changed its launcher regex from `/\bopen\b/` to `/['"]open['"]/`. The change is needed: the new script contains the file name `box-lid-open.png`, which the old regex matched as a browser launcher. It is a small edit outside the files listed in the proposal's "Impact". I accept it; the Orchestrator may want to mention it in the integration notes.
2. The README line added at the manual step "Final drawings fit the geometry" runs past the wrapping width of the neighbouring lines. Prettier accepts it, so this is cosmetic.
3. I could not confirm that the "Files" test fails on a wrong size or colour type, since I must not modify files. The test logic reads correctly.
4. The approval of the before/after comparison (task 6.1) belongs to the human; the comparison image exists at `.cache/home-box/comparison.png`.
