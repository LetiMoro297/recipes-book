## Iteration 1 — 2026-12-15 — PASS

### Alignment
- The proposal, design, tasks and delta specs agree with each other and with ADR 0003. The ADR edit matches the planned wording, including the `Date` and `Change` lines.
- I compared each modified requirement with the main spec word by word. Each delta removes only the clauses of the two dropped decisions, and everything else is word for word.
- Removed requirements are re-added under the new name with the same remaining text (Card index appearance, Embroidered home title, Page look ×2, Ingredient list appearance, Menu appearance).
- Scenarios that use 360 or 1280 px only as a test condition stay. These are the photo crop, the back link, short and long pages, "Card animation → Phone (manual)", and the home's "No image and no font file".
- The remaining matches in `openspec/specs/` are the text the deltas replace when the change is archived. No delta contradicts or duplicates an existing requirement. `openspec validate adr-0003-trim --strict` passes.

### Checks run
| Command | Result |
|---|---|
| `openspec validate adr-0003-trim --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | pass (0 errors, 0 warnings) |
| `npm run test:unit` | pass (38 files, 384 tests) |
| `npm run test:e2e -- e2e/home.spec.ts e2e/card-index.spec.ts e2e/recipe-page.spec.ts e2e/ingredient-page.spec.ts e2e/ingredient-list.spec.ts` | pass (46 passed) |
| grep of README, `docs/` (except roadmap), `src/`, `e2e/` and `openspec/specs/` for the removed phrases | See below |
| `git status --short` | clean |

The grep matches are of three kinds:
- 360 and 1280 px used as test conditions, which stay by design.
- The "Embroidered title" ADR bullet ("a system font … (no font file)"), which the design explicitly keeps.
- Main-spec text that the deltas replace at archive.

### Completeness
Tasks: 16/16. Requirements: 14/14.

The 14 are the 7 delta capabilities' removals, renames and modifications:
- 6 removed
- 5 added
- 8 modified

I checked that each task is actually done:
- **1.1:** the ADR matches the planned wording.
- **2.1–2.3:** the five tests are deleted. The unused `all` helper in `e2e/ingredient-list.spec.ts` is gone. `all` is still used in the other e2e files, and lint passes.
- **2.2:** the home test is renamed and keeps its no-`<img`, no-`data:` and `@font-face` checks.
- **3.1:** `src/app.css` loses only the comment.
- **4.1–4.7:** the README edits match the plan.
- **5.1:** the `Purpose` line of `openspec/specs/site-layout/spec.md` is updated.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence |
|---|---|---|---|
| Embroidered home title | No image and no font file | Yes | `e2e/home.spec.ts:64` (no `<img`, no `data:`, no `@font-face`) |
| Embroidered home title | Title markup, thread colours | Yes | Unchanged tests still pass |
| Embroidered home title | Embroidered look (manual) | Yes | `README.md` Home, "Embroidered look" at 1280 px |
| Recipe box link | Size and look (manual) | Yes | `README.md` Home, "Size and look" |
| Card index appearance | Box and scroll (manual) | Yes | `README.md` Card index, "Box and scroll" |
| Card look | Look scenarios | Yes | Only the origin clause removed; tests unchanged |
| Card animation | Phone (manual) | Yes | `README.md`, "Phone" step |
| Ingredient list appearance | Look (manual) | Yes | `README.md` Ingredient list, "Look" |
| Page look (ingredient page) | Look and layout (manual) | Yes | `README.md` Ingredient page |
| Page look (recipe page) | Look and layout (manual); one definition of the hidden text style | Yes | `README.md` Recipe page; `src/app.css.test.ts` still has the `.sr-only` test |
| Photo, Page order (ingredient page and recipe page) | Placeholder without photo, etc. | Yes | Existing e2e tests pass |
| Menu appearance | Look (manual) | Yes | `README.md` Menu, "Look" |
| Back link | Look at 360 and 1280 px | Yes | Unchanged scenario, minus "system fonts" |
| Mobile first, no outside resources | Removed | Yes | Main-spec text goes at archive |

### Quality
- No production code changes beyond one removed comment in `src/app.css`. The viewport meta tag, the manifest and the service worker are untouched.
- No dead code was left behind and no helper is unused. Lint, format and types are clean.
- The diff stays in scope: the ADR, the README, the tests, the `src/app.css` comment and the `Purpose` line. `docs/roadmap.md`, the other ADR decisions and `docs/agents/` are untouched.

### Blocking findings
None.

### Non-blocking notes
1. `README.md:23-24` (Description): after the sentence was removed, the line is long and the wrapping is uneven. Prettier accepts it, so it is cosmetic only.
2. `docs/roadmap.md:13` still lists the `adr-0003-trim` row. It is maintained by the Orchestrator and was out of scope, as the proposal says.

## Iteration 2 — 2026-12-15 — PASS

`git status` is clean. Nothing was modified.

### Alignment
- The proposal, design, tasks and seven delta specs agree with each other.
- The session merge changed `site-menu` (the "Button at the screen edge" scenario and the new text of "Menu button and drawer on every page"). The delta touches only "Menu look", which that merge left alone, so the two do not collide.
- I diffed each `MODIFIED` and `ADDED` requirement word for word against the current main spec, including the renames. The only differences are the removed clauses and scenarios (system fonts, another origin, mobile first, 360 px "no horizontal scrolling / without zooming", the 1280 px centred column). Scenarios that use 360 or 1280 px only as a test condition are kept.
- The ADR edit matches `design.md`: the date and change lines are updated, and the "Embroidered title" bullet is kept (it still says "a system font … (no font file)").
- The delta does not contradict ADR 0001 or the `pwa-shell` spec. The PWA stays and offline behaviour was already left to later changes.

### Checks run
| Command | Result |
|---|---|
| `openspec validate adr-0003-trim --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 38 files, 384 tests pass |
| `npm run test:e2e -- home, card-index, recipe-page, ingredient-page, ingredient-list` | 46 passed |
| grep for the removed phrases in README, `docs/`, `src/`, `e2e/` | only the intended leftovers (see notes) |

### Completeness
Tasks: 16/16. Requirements: 7/7 capabilities handled.
- `docs/adr/0003-…md`: the bullet, the sentence, both Context sentences and the Consequence are removed, and the date and change lines are updated.
- `src/app.css.test.ts`: the `loads nothing from outside` test is deleted.
- `e2e/home.spec.ts`: the viewport assertion and the origin check are dropped. The no-`<img`/no-`data:` check and the `@font-face` check on every linked stylesheet stay, and the test is renamed.
- The four other e2e files: the `nothing comes from another origin` test is deleted. The `all` helper is still used in `card-index`, `recipe-page` and `ingredient-page`. It is removed from `ingredient-list`, where nothing uses it any more. Lint is clean.
- `src/app.css`: one comment line is removed and nothing else.
- `README.md`: the description sentence and the manual steps of the removed scenarios are removed. The kept steps match the kept scenarios, including the menu's "Button at the screen edge" step from the session merge.
- `openspec/specs/site-layout/spec.md`: the `Purpose` line is updated.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence |
|---|---|---|---|
| Embroidered home title | No image and no font file | yes | `e2e/home.spec.ts:64` (no `<img`, no `data:`, no `@font-face`) |
| Embroidered home title | Look at 1280 px (manual) | n/a | README "Embroidered look" |
| Recipe box link | Size and look (manual) | n/a | README "Size and look" |
| Page look, Ingredient list appearance, Menu appearance | Look (manual) | n/a | README "Look and layout" (recipe page and ingredient page), "Ingredient list → Look", "Menu → Look" |
| Page order, Photo (`recipe-page`, `ingredient-page`) | placeholder without photo | yes | the existing placeholder tests still pass (e2e green) |
| Card animation | Phone (manual) | n/a | README "Card index → Phone" |
| Card look, Card index appearance, Back link | unchanged apart from the removed clauses | yes | unit and e2e pass |
| Mobile first, no outside resources (removed) | Viewport declared, Nothing from outside, Phone and desktop | n/a | the tests are removed with the requirement |

### Quality
- No production code changes. The viewport meta tag, manifest and service worker are untouched.
- No dead code or unused imports.
- The deleted tests have no replacement, as the plan says.
- The README text is short and consistent with the specs.

### Blocking findings
None.

### Non-blocking notes
1. The old requirement text still sits in `openspec/specs/` (for example `site-layout/spec.md:28`, plus `card-index`, `ingredient-*` and `recipe-page`). It disappears when the change is archived and synced, so task 5.3's "no match left" holds only after the archive.
2. The "content column" no longer has a defining requirement. `site-layout/spec.md:116` and `site-menu/spec.md:7` and `:28` mention it, and the new "Ingredient list appearance" text does too. The column still exists in the code, so nothing is wrong now. If the human later wants to drop or change the column, there is no requirement to point to.
3. The viewport meta tag stays in `src/app.html` and `src/error.html`, now without a spec or test. This is declared out of scope in the proposal.
