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
