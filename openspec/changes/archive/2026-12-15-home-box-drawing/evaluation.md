## Iteration 1 — 2026-12-15 — PASS

### Alignment
- Proposal, delta spec, design and tasks agree with one another and with the code.
- `openspec validate home-box-drawing --strict` passes.
- The MODIFIED requirements ("Embroidered title", "Recipe box link", "Opening the box") replace the main-spec text that forbade images and described the SVG box.
- The "Home route" and "Reduced motion on the home" requirements are untouched and still hold.
- No other main spec or ADR contradicts the change.

### Checks run
| Command | Result |
|---|---|
| `openspec validate home-box-drawing --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 389/390; the failure is the unrelated `src/lib/server/db/migrate.test.ts` ("creates a table added to a schema…"), a 5 s timeout under full-suite load; the same file run alone passes 3/3 |
| `npm run test:e2e -- e2e/home.spec.ts` | 6/6 pass |
| `npm run build` | pass; the three hashed PNGs are emitted under `_app/immutable/assets/` and none is inlined |
| Manual PNG check (decoded in Python) | see Scenarios, "Files" and "Placeholders mark the geometry" |
| `git status` | clean (`build/` is git-ignored) |

### Completeness
Tasks: 7/7 ticked and done. Requirements: 4/4 implemented (Box drawing, Embroidered title, Recipe box link, Opening the box).

### Scenarios
| Requirement | Scenario | Satisfied | Evidence |
|---|---|---|---|
| Box drawing | Files | yes | `src/lib/home-box.test.ts` ("is a 1200 × 900 RGBA PNG", three files); decoded: 1200×900, 8-bit, colour type 6 |
| Box drawing | Geometry written once | yes | `src/lib/home-box.ts:25-31`; `home-box.test.ts` "writes the geometry once" |
| Box drawing | Layers in the markup | yes | `e2e/home.spec.ts:30-56` (three `img`, `alt=""`, 1200×900, `src` starting with `/`, each 200 `image/png`); `src/routes/page.test.ts`; the build shows no `data:` |
| Box drawing | Placeholders mark the geometry (manual) | yes | `box.png` opaque pixels span y 300–854 and x 150–1049; `box-lid.png` y 300–419; `box-lid-open.png` y 45–299 and x 200–999; corners transparent; margin of at least 45 px. Viewed: hinge line beige, opening butter, body terracotta, lid rose, open lid sky |
| Embroidered title | Title markup / thread colours | yes | title code untouched; existing tests green |
| Embroidered title | Nothing from outside | yes | `e2e/home.spec.ts:78-` still refuses `data:`; the "no `img` outside the box link" check is in `page.test.ts` |
| Recipe box link | Link markup | yes | `e2e/home.spec.ts:30-` and `page.test.ts` (one link, `aria-label`, content only the three images) |
| Recipe box link | Label defined once | yes | `labels.ts` unchanged, the page uses `openBoxLabel` |
| Recipe box link | Keyboard, without JavaScript, size, hover (manual) | satisfied by code, not run | `+page.svelte` (plain `<a href>`, `.box:focus-visible`, `.box` 24rem, `.box:hover .stack { filter: brightness(0.9) }` on the stack so all three layers darken together); `README.md` "Manual steps" has matching steps |
| Opening the box | Click decision | yes | `boxClick` unchanged and tested |
| Opening the box | Zoom target | yes | `home-box.test.ts` "zooms on the centre…" gives (192, 110.4) and scales 27.78 and 10.42 |
| Opening the box | Open and land, second click, Back, modified click (manual) | satisfied by code, not run | `+page.svelte:28-` (closed lid `scaleY(1→0)`, then open lid `scaleY(0→1)`, `lidMs/2` each, then the zoom with `zoomTarget`; `reset()` cancels all animations); `README.md` steps updated |

### Quality
- The code follows `design.md`: three `img` in `div.stack` in the order open lid, box, closed lid, imported with `?no-inline`, with the hinge written once in TypeScript and once in the CSS, with a comment pointing to the TypeScript.
- The inline zoom arithmetic is now the tested `zoomTarget`.
- There are no new dependencies and no dead code. The old SVG styles are removed, and no throwaway script was left in the repository.
- `README.md` is updated in the description, "Size and look", "Hover" and "Open and land", including the phone-sized check.
- All 14 changed files are in scope.

### Blocking findings
None.

### Non-blocking notes
1. `migrate.test.ts` timed out once in the full unit run, then passed alone. It is unrelated to this change (drizzle-kit generate under 38 parallel workers).
2. The spec scenario "Nothing from outside" also says there is no `img` outside the box link, but the HTTP e2e test only refuses `data:`. The component test (`page.test.ts`) covers the `img` part, so the scenario is still covered.
3. The manual scenarios (animation, hover, zoom on a phone-sized viewport, Back, reduced motion) were not run in a browser; there is no browser harness in the project, as `design.md` states. I judged them from the code and the README steps only.

## Iteration 2 — 2026-12-15 — FAIL

### Alignment
- The delta spec, `design.md`, `tasks.md` and the main specs agree. The change adds "Box drawing" and modifies "Recipe box link", "Opening the box" and "Embroidered home title". That last one now follows the merged `adr-0003-trim` text (no 360 px rule, no rule about resources from outside).
- No ADR is contradicted.
- `openspec validate home-box-drawing --strict`: valid.

### Checks run
| Command | Result |
|---|---|
| `openspec validate home-box-drawing --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 38 files, 389 tests, all pass |
| `npm run test:e2e -- e2e/home.spec.ts` | 6/6 pass |
| Browser measurement of the stack | **not run**: Chrome would not start in the sandbox (it needs its profile outside the repo). I did not retry unsandboxed. |

### Completeness
Tasks: 13/13 ticked. Requirements: 4/5. The "Box drawing" layout requirement (three images stacked on the same rectangle) is not met in the markup and CSS, see finding 1.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence |
|---|---|---|---|
| Box drawing | Files | yes | `src/lib/home-box.test.ts` reads the IHDR of the 3 PNGs |
| Box drawing | Geometry written once | yes | `src/lib/home-box.ts:25-30`, tested |
| Box drawing | Layers in the markup | yes (HTTP) | `e2e/home.spec.ts:27` (3 `img`, `alt=""`, 1200/900, 200 `image/png`) |
| Box drawing | Placeholders mark the geometry (manual) | not run | I did not look at the files on a coloured background |
| Recipe box link | Link markup / Label defined once | yes | `src/routes/page.test.ts`, `e2e/home.spec.ts` |
| Recipe box link | Size and look, Hover (manual) | not run | Blocked by finding 1 |
| Opening the box | Click decision | yes | `home-box.test.ts` |
| Opening the box | Zoom target | yes | `home-box.test.ts`: (192, 110.4), scales 27.78 and 10.42 |
| Opening the box | Open and land, Second click, Back, Modified click (manual) | not run | Not checkable here. The code paths match the spec. |
| Embroidered home title | No image and no font file | yes | `e2e/home.spec.ts:75` |

### Quality
- Code follows `design.md`: `?no-inline` imports, stack order open lid → box → closed lid, `zoomTarget` is a pure function, the hinge is duplicated once in the CSS with a comment pointing at `home-box.ts`.
- The throwaway placeholder script is not in the repo, and `git status` is clean.
- The README description and manual steps follow the merged spec.
- Apart from finding 1, I found no dead code, no out-of-scope change and no new dependency.

### Blocking findings
1. [behaviour] `src/routes/+page.svelte:176-180` (with `:107-120`) — The three `img` carry `height="900"`. The `.stack img` rule sets only `width: 100%` and no `height`, and nothing global resets it (`grep` of `src/app.css`, `src/routes/+layout.svelte` and `src/app.html` finds no `img` rule and no `height: auto`). The HTML `height` attribute is a presentational hint, so each image keeps `height: 900px`. The images are absolutely positioned at `inset: 0`, so they should be about 384 × 900 px, not 384 × 288. They would be stretched about 3× vertically and overflow the `.stack` (`aspect-ratio: 4 / 3`, 288 px tall at 24rem wide).
   - **Effect on the spec:** the layers no longer share one rectangle (Box drawing), and the drawing would not match the geometry. The hinge origin (`calc(300 / 900 * 100%)`) and the zoom point from `zoomTarget`, which assumes a box of `width × width·3/4`, would then be wrong. This breaks "Size and look", "Hover" and "Open and land".
   - **Why the tests miss it:** no test or manual step measures the rendered size, so unit, component and e2e checks all pass.
   - **Not confirmed in a browser:** I derived this from the cascade and could not measure it. The fix is small: add `height: auto` to `.stack img`, or set `height: 100%`. Someone should then confirm in a real browser that each layer measures 384 × 288 at 1280 px.
   - **To reproduce:** open `/` at 1280 px and read `getBoundingClientRect()` of `.box img`.

### Non-blocking notes
- The manual scenarios (placeholders on a coloured background, hover, open and land at 1280 px and on a phone-sized viewport) were not run here. They should be done once finding 1 is fixed, since the lid animation and zoom depend on the layout.
- `.box { z-index: 1 }` in `src/routes/+page.svelte` has no effect on a non-positioned element until the zoom makes it `position: fixed`. It is pre-existing and harmless.

## Iteration 3 — 2026-12-15 — FAIL

### Alignment
- `proposal.md`, `design.md`, the delta spec and `tasks.md` agree with each other.
- The delta follows the merged main spec. "Embroidered home title" carries the `adr-0003-trim` wording and adds "outside the box link".
- ADR 0003 is not contradicted: the look, the palette and reduced motion are unchanged.
- No delta requirement duplicates an existing one.

### Checks run
| Command | Result |
|---|---|
| `openspec validate home-box-drawing --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 38 files, 389 tests passed |
| `npm run test:e2e -- e2e/home.spec.ts` | 6 passed |
| Pixel probe of the three PNGs (throwaway script in `$TMPDIR`, deleted) | geometry matches, see "Scenarios" |
| `git status` after all runs | clean |

### Completeness
Tasks: 13/13. Requirements: 3/3 (Box drawing, Recipe box link, Opening the box). The change leaves "Embroidered home title" unchanged apart from its wording.

I did not re-run `npm run build`. The e2e run served the images as 200 `image/png`, and no `data:` URL appears in the HTML.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Box drawing | Files | yes | `src/lib/home-box.test.ts:38-46` checks the signature, IHDR, 1200 × 900, depth 8, colour type 6 on the three files. |
| Box drawing | Geometry written once | yes | `src/lib/home-box.ts:25-33` exports the constants. `home-box.test.ts:33-37` checks them. The page reads `zoomTarget` (`+page.svelte:46`). |
| Box drawing | Layers in the markup | **partly** | Count, `alt=""`, size and `src` not `data:` are tested (`e2e/home.spec.ts:44-53`, `page.test.ts:26-31`). Status 200 and `image/png` are tested in the e2e. **The order open lid, box, closed lid is not tested** (finding 1). The markup itself has the right order (`+page.svelte:103-122`). |
| Box drawing | Placeholders mark the geometry (manual) | yes | Probe results: `box.png` bbox x150–1049, y300–854, with the hinge (beige) at y300, x200–999. The butter opening runs from y301 to y389 (widening to x150–1049). `box-lid.png` bbox y300–419, back edge x200–999 on y300. `box-lid-open.png` bbox x200–999, y45–299. Everything is inside the 45 px margin. |
| Recipe box link | Link markup | yes | `e2e/home.spec.ts:27-57` and `page.test.ts:19-34`. |
| Recipe box link | Label defined once, Keyboard, No JS | yes | Unchanged. The label is in `labels.ts`, the focus outline is at `+page.svelte:168`, and the link is a plain `<a href>`. |
| Recipe box link | Size and look (manual) | yes | `.box` width is `min(24rem, 100%)`. `.open-lid` is `scaleY(0)` at rest (`+page.svelte:187-189`). The README step is updated. |
| Recipe box link | Hover (manual) | yes | `.box:hover .stack { filter: brightness(0.9) }` (`+page.svelte:190`) darkens the three layers together. The README step "Hover" is added. |
| Opening the box | Click decision | yes | `boxClick` is unchanged and its test is unchanged. |
| Opening the box | Zoom target | yes | `home-box.test.ts:25-31`: (192, 110.4), 27.78 and 10.42. |
| Opening the box | Open and land, Second click, Back, Modified click (manual) | yes (by reading) | Two steps of `lidMs / 2` (`+page.svelte:33-43`), then the zoom with `zoomTarget`. `reset()` cancels all animations and clears the style. The decision logic is untouched. The README steps are updated. |
| Embroidered home title | No image and no font file | yes | `e2e/home.spec.ts:75-95`: no `data:`, no `<img` outside the link, no `@font-face`. `page.test.ts:36-40` covers the same. |

### Quality
- The code follows `design.md`: one stack of three `img`, `?no-inline` imports, a single geometry source with the hinge value duplicated once in the CSS and commented, and a `zoomTarget` that is pure and tested.
- The SVG-only styles are removed. There is no dead code and no new dependency. The throwaway generator script is not committed.
- The diff stays inside the change's scope: README, tests, `home-box.ts`, the page and the assets.
- The last commit, `ce49d6b`, fixes the layers' rectangle (`height: 100%` against the `height="900"` attribute). The comment explains why.

### Blocking findings
1. [behaviour] `e2e/home.spec.ts:44-53`, `src/routes/page.test.ts:26-31` — the scenario "Layers in the markup" requires the three `img` "in the order open lid, box, closed lid", but no automated test checks the order. The tests only count the images and check their common attributes, so swapping the three `<img>` in `+page.svelte:103-122` would still pass every check. That would paint the open lid in front of the box, or the closed lid behind it. Expected: a test that identifies each layer (for example by the file name in `src`, or by `class`) and asserts the order, in the component test or the e2e. To reproduce, reorder the images in `+page.svelte` and run `npm run test:unit` and `npm run test:e2e -- e2e/home.spec.ts`. Both pass.

### Non-blocking notes
- Hover darkening and the lid animation are verified by reading the CSS and script only. Browser behaviour and the zoom on a phone viewport remain the manual steps in `README.md`, as the design says.
- The `hingeY` constant (300) is also written in the CSS as `calc(300 / 900 * 100%)`. The design accepts this duplication, and it is commented in both places.
- The hover `filter` stays applied while the box is lifted for the zoom if the pointer is still on it. This is harmless, since it is a slight darkening during a blurred zoom.

## Iteration 4 — 2026-12-15 — PASS

### Alignment
- The proposal, the delta spec, `design.md` and `tasks.md` agree with each other.
- The delta spec modifies three existing requirements: "Recipe box link", "Opening the box" and "Embroidered home title". It adds "Box drawing". Each MODIFIED block keeps every scenario of the main spec and adds only "Hover".
- Nothing in the delta contradicts or duplicates a main-spec requirement.
- The main spec `cookbook-home` is identical on the session branch and on this branch.
- "Home route" and "Reduced motion on the home" still hold.
- No ADR is touched. `docs/roadmap.md` lists the change.

### Checks run
| Command | Result |
|---|---|
| `openspec validate home-box-drawing --strict` | valid |
| `npm run lint` | no output |
| `npm run format:check` | all files formatted |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 38 files, 389 tests passed |
| `npm run test:e2e -- e2e/home.spec.ts` | 6 of 6 passed |
| `npm run build` | OK |
| `git status` after all runs | clean |

I did not check for `data:` in `build/` separately. The e2e test "no data URL" passes against the build.

### Completeness
Tasks: 13/13. Requirements: 4/4 (the new "Box drawing" and the three modified ones).

### Scenarios
| Requirement | Scenario | Satisfied | Evidence |
|---|---|---|---|
| Box drawing | Files | yes | `home-box.test.ts` ("%s is a 1200 × 900 RGBA PNG") checks the signature, IHDR, 1200 × 900, depth 8 and colour type 6 for the three files. |
| Box drawing | Geometry written once | yes | `home-box.ts` exports `canvas`, `hingeY` and `opening`. `home-box.test.ts` ("writes the geometry once") checks the values. `+page.svelte` reads the zoom target from `zoomTarget`. |
| Box drawing | Layers in the markup | yes | `page.test.ts` checks three `img` in the order `box-lid-open`, `box`, `box-lid`, each with `alt=""`, `width="1200"` and `height="900"`. `e2e/home.spec.ts:27` checks the three `img` and that every `src` is not `data:` and answers 200 `image/png`. |
| Box drawing | Placeholders mark the geometry (manual) | yes | I decoded the PNGs. `box.png` covers x 150–1049, y 300–854. At y 300 it is x 200–999, and nothing is above y 300. `box-lid.png` covers y 300–419 and is x 200–999 at y 300. `box-lid-open.png` covers x 200–999, y 45–299. The margin is at least 45 px and the background is transparent. The colours are terracotta, butter and line beige in `box.png`, rose in `box-lid.png` and sky in `box-lid-open.png`, all from `app.css`. |
| Recipe box link | Link markup | yes | `page.test.ts` and `e2e/home.spec.ts:27`: one link, with `href` and `aria-label`, whose only content is the three images, with no visible text. |
| Recipe box link | Label defined once | yes | Unchanged. `openBoxLabel` still comes from `labels.ts`. |
| Recipe box link | Keyboard, Without JavaScript | not run | Manual scenarios. The link, its focus outline and `href` are untouched. |
| Recipe box link | Size and look, Hover | not run | Manual scenarios. `+page.svelte` sets `.box:hover .stack { filter: brightness(0.9) }` on the stack, so the three layers darken together. The README manual steps match. |
| Opening the box | Click decision | yes | `home-box.test.ts` (unchanged). |
| Opening the box | Zoom target | yes | `home-box.test.ts` ("zooms on the centre of the opening…"): (192, 110.4) in both viewports, scales about 27.78 and 10.42. |
| Opening the box | Open and land, Second click, Back to the home, Modified click | not run | Manual scenarios. In code, the closed lid animates to `scaleY(0)` for `lidMs/2`, then the open lid animates from 0 to 1 for `lidMs/2`, both on the hinge origin. The zoom uses `zoomTarget(rect, viewport)`. `reset()` cancels all animations, which returns the open lid to CSS `scaleY(0)`, and clears the link's style. `boxClick` and `goto` are unchanged. |
| Embroidered home title | No image and no font file | yes | `e2e/home.spec.ts:75` and `page.test.ts` check no `data:`, no `@font-face` and no `<img` outside the link. |
| Embroidered home title | Title markup, Thread colours | yes | The title is untouched, and its `svg` is still `aria-hidden`. |

### Quality
- The code follows `design.md`: one `.stack` with three `img` using `?no-inline`, `zoomTarget` as a pure function, and a single hinge number duplicated in the CSS with a comment pointing at `home-box.ts`.
- There is no dead code. The SVG-only styles are removed, and no throwaway script was committed.
- No dependency was added.
- The changes stay in scope: `README.md`, the home page and its tests, `home-box.ts` and the PNGs.
- The README description and manual steps are updated: the description, "Size and look", "Hover" and "Open and land", with the phone-sized check.

### Blocking findings
None.

### Non-blocking notes
1. The scenario "Layers in the markup" asks for the order open lid, box, closed lid over HTTP. The order is checked in `src/routes/page.test.ts`, not in `e2e/home.spec.ts:27`. Both read the same server render, so coverage is equivalent.
2. The hinge value (`300 / 900`) exists in the CSS and in `hingeY`. The design accepts this duplication and the comment points at it.
3. The hover value `brightness(0.9)` is a first guess, as the design says. It needs the human's eye in the manual "Hover" step.
