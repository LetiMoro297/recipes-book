# Evaluation: photo-layout

## Iteration 1 — 2026-12-20 — PASS

The change passes with no blocking findings. The 7 failing tests come from the known base issue.

### Alignment
The proposal, design, delta specs and tasks agree with each other. The new `photo-frame` capability holds the layout once. The "Photo" requirements in `recipe-page` and `ingredient-page` only point to it, so nothing is duplicated or contradicted. No ADR is affected.

### Checks run
| Command | Result |
|---|---|
| `openspec validate photo-layout --strict` | valid |
| `npm run lint` | pass |
| `npx prettier --check src/lib README.md` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit -- --run` | 407 pass, 7 fail. All 7 failures are in `src/pr-template.test.ts`, the known base issue |
| e2e | not run: the change only touches the style, and no e2e test covers the new scenarios (the layout ones are manual) |

`git status` is clean.

### Completeness
Tasks: 4/4. Requirements: 3/3 (`photo-frame` Photo layout, recipe-page Photo, ingredient-page Photo).

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Photo layout | Rules in the component | yes | `src/lib/PhotoFrame.svelte:21-33`; `PhotoFrame.test.ts:5` |
| Photo layout | One component for both pages | yes | `ricette/[id]/+page.svelte:54`, `ingredienti/[id]/+page.svelte:35`; `PhotoFrame.test.ts:18` |
| Photo layout | Phone (manual) | yes | `width: 100%` with `aspect-ratio`; manual steps in `README.md` (Square crop, Landscape crop) |
| Photo layout | Tablet and desktop (manual) | yes | 25vh = 200 px; 200 × 4/3 ≈ 267 px; `box-sizing: border-box` (`app.css:31`), so the border adds no size; README |
| recipe/ingredient Photo | With a photo / Without a photo / Crop (manual) | unchanged | the image keeps `object-fit: cover`; the placeholder SVG fills the same frame |

### Quality
- The code follows `design.md`: the ratio is passed as a number in the `--ratio` custom property, and the size does not depend on the image file.
- The diff is small, adds no dependencies and stays in scope.

### Blocking findings
None.

### Non-blocking notes
1. **Weak test:** in `PhotoFrame.test.ts:8`, the `'width: 100%'` check also matches the `img, svg` rule. The test would still pass if `.photo` lost its `width: 100%`. The `var(--ratio)` check also doesn't confirm that the width is calculated from the capped height. Checking the `.photo` rule blocks themselves would make it stronger.
2. **Proposal mismatch:** the proposal says the scenario "Landscape crop (manual)" checks the layout too, but the delta scenarios keep their old wording. The layout is covered by the `photo-frame` manual scenarios and the README, so this is only a small difference between documents.
