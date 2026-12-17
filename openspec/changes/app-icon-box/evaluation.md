# Evaluation: app-icon-box

## Iteration 1 — 2026-12-17 — PASS

### Alignment
Proposal, delta spec (`pwa-shell`, ADDED "App icons"), design and tasks agree with each other and with the main `pwa-shell` spec. The manifest, its sizes and `e2e/pwa.spec.ts` are untouched, as planned. The delta adds a new requirement and does not duplicate or contradict "Web app manifest". The diff stays within the scope in `proposal.md`, and no new dependency was added. No ADR applies, and none is needed.

### Checks run
| Command | Result |
|---|---|
| `openspec validate app-icon-box --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 40 files, 404 tests pass |
| `npm run test:e2e -- e2e/pwa.spec.ts` | 4/4 pass |
| `npm run icons:render` (run twice, `cmp` against the committed files) | all three files byte-identical to the commit and between runs; `git status` clean |
| `npm run build` and grep for `sharp` in `build/` and `.svelte-kit/output` | build OK, no match |
| `file static/icons/*.png` | 192×192, 512×512, 512×512, all "8-bit colormap" |
| `app-icons.test.ts` against the old placeholder files (restored for a moment, then put back) | 4 of 7 tests fail, so the test catches the placeholders. The three "draws something" tests pass on them (see the note below). |

### Completeness
Tasks: 9/9 (all ticked, and each verified). Requirements: 1/1 ("App icons").

### Scenarios
| Requirement | Scenario | Satisfied | Evidence |
|---|---|---|---|
| App icons | Files are small and opaque | Yes | `src/lib/app-icons.test.ts:30-40` checks size, bit depth 8, colour type 3, no `tRNS` and at most 20 KB. Files are 2614, 5348 and 5348 bytes. |
| App icons | Maskable chest inside the safe zone | Yes | `app-icons.test.ts:58-75`. The chest's farthest point is about 190 px from the centre: the lower corner (104,362) is about 185 px away plus a 5 px stroke (`scripts/app-icon.svg:4`). |
| App icons | Every icon draws something | Yes | `app-icons.test.ts:42-55` |
| App icons | Rendering is reproducible | Yes | Two runs gave byte-identical files and `git status` stayed clean. |
| App icons | Icons look like the chest (manual) | Ready for human approval | `.cache/app-icon-box/preview.png` is git-ignored. It shows the 512 icon, the maskable one, the maskable one under a circular mask, and the 192 icon at 48 px. Nothing is cut by the mask, and the chest, lid, clasp and rose are legible. The README step is at `README.md:312-313`. |

### Quality
- The SVG uses plain shapes and solid fills only: one rose plus two leaves, no text, no thin lines.
- The script follows the design: SVG rendered per target size, no options, one size line printed per file.
- The test uses `node:fs` for the PNG chunks and `sharp` for the pixels. `sharp` stays out of the build.
- README text is short and in the right places. No dead code and nothing outside the scope.

### Blocking findings
None.

### Non-blocking notes
1. The hex colours in `scripts/app-icon.svg` were not re-checked against `box-lid.png` and `box.png`. The look is judged by the human on the preview, as the design says.
2. `app-icons.test.ts:42` ("draws something") also passes on the old placeholder disc. That is expected from the scenario's wording, and the other checks do catch the placeholders.
3. The "any" icons keep the same generous margin as the maskable one. The design already accepts this, and a tighter variant is a possible later change.
4. At 48 px the rose and the clasp are only dots. The chest silhouette still reads, and this is left to the human's approval of the preview.

`git status` is clean at the end of the evaluation.
