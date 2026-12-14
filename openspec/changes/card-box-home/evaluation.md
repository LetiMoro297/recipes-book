# Evaluation: card-box-home

## Iteration 1 — 2026-12-14 — PASS

### Alignment
The proposal, design, tasks and the five delta specs agree with each other, with the main specs and with ADR 0003 (embroidered title, reduced motion). The `home-page` capability is removed entirely, as planned. The reworded `ingredient-page` requirement ("Recipes using the ingredient") only drops the reference to the removed `home-page` order. It spells the order out and changes nothing else. Nothing in the other main specs still describes the provisional home's lists. The README description and the roadmap row were updated.

### Checks run
| Command | Result |
|---|---|
| `openspec validate card-box-home --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 34 files, 372 tests pass |
| `npm run test:e2e -- e2e/home.spec.ts e2e/site.spec.ts e2e/recipe-page.spec.ts e2e/ingredient-page.spec.ts e2e/card-index.spec.ts` | 52 passed |
| `git status` after the checks | clean |

### Completeness
Tasks: 15/15. Requirements: 4/4 (Home route, Embroidered title, Recipe box link, Opening the box, Reduced motion on the home). The removal of `+page.server.ts` and `listRecipes` is done, and `listIngredients` and `byName` are kept as planned.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence |
|---|---|---|---|
| Home route | Page served | yes | `e2e/home.spec.ts` (one `h1` before the first `<a `, title) |
| Home route | No lists | yes | `e2e/site.spec.ts:13` |
| Home route | Empty database | yes | `e2e/site.spec.ts:26` |
| Embroidered title | Title markup | yes | `src/routes/page.test.ts`; `+page.svelte` (`sr-only` text, `aria-hidden` SVG) |
| Embroidered title | Thread colours defined once | yes | `src/app.css:20-25`; `src/app.css.test.ts` |
| Embroidered title | Nothing from outside | yes | `e2e/home.spec.ts` (no `img`, no `data:`, same-origin files) |
| Recipe box link | Link markup | yes | `e2e/home.spec.ts`; `page.test.ts` |
| Recipe box link | Label defined once | yes | `labels.ts`; `app.css.test.ts` |
| Opening the box | Click decision | yes | `src/lib/home-box.test.ts` (all 8 cases, in order) |
| Site layout | Header on the home | yes | `+layout.svelte`; `e2e/home.spec.ts` |
| Site layout | Header on another page | yes | existing `e2e/card-index.spec.ts:57` |
| Site layout | Header on the error page | yes | existing `e2e/home.spec.ts` 404 test |
| Site URLs | Home uses them | yes | `e2e/home.spec.ts` (href is `/schedario`) |
| Site URLs | Card index uses them | yes | existing `e2e/card-index.spec.ts:71` |
| Site URLs | Recipe path is served | yes | `e2e/ingredient-page.spec.ts:237` |
| Site URLs | Ingredient path is served | yes | existing `e2e/recipe-page.spec.ts:244` |
| Site URLs | Card index path is served | yes | `e2e/home.spec.ts` |
| Manual scenarios (look, size, keyboard, no JS, open and land, second click, Back, modified click, reduced motion) | n/a | not run | They have one README step each (`README.md`, section "Home") |

### Quality
- The code follows `design.md`.
  - The click decision is a pure function, and timing sits in one place (`home-box.ts`).
  - The box is a plain `<a>`.
  - The animation uses the Web Animations API, with the `html` overflow lock restored on destroy and on reset.
  - There is no new dependency.
- Reading the animation code, I found no logic error in the lift into a fixed layer, the zoom maths, or the `opening` guard that ignores further clicks.
- Neither Chromium nor WebKit is installed in this environment. The lid and zoom animation, Back and bfcache behaviour, and the visual look were therefore not exercised. The spec marks them as manual steps.
- Removed tests match the "What goes" list in `design.md`. Nothing was changed outside the scope.

### Blocking findings
None.

### Non-blocking notes
1. `src/routes/+page.svelte` (`open`) has no `catch`. If `pageshow` with `persisted` calls `reset()` while an animation runs, `.finished` rejects with `AbortError`. That surfaces as an unhandled promise rejection in the console. It is harmless and unlikely, because client-side `goto` does not use the bfcache. A `.catch(() => {})` would silence it.
2. `<div class="top-view" aria-hidden="true">` is always in the home's HTML, after the box link. It is decorative and hidden from assistive technology, and the tests allow it. A strict reading of "nothing else in the page content" could object to it, though the spec's listed exclusions are lists and links.
3. `.box { z-index: 1 }` has no effect until the box becomes `position: fixed` during the zoom. That is intended, but a short comment would say so.

## Iteration 2 — 2026-12-14 — FAIL

### Alignment
- The five delta specs agree with the proposal, design and tasks.
- The delta specs for `site-layout`, `site-urls`, `ingredient-page` and `home-page` apply cleanly to the main specs, including the `side-drawer` changes now in them. `site-urls` keeps the `/ingredienti` requirement. The `ingredient-page` delta spells out the ordering that used to come from `home-page`. Nothing outside `home-page` still points to it.
- **Conflict with `site-menu`.** The delta `site-layout` removes the site-name link from the header on `/`. The main spec `openspec/specs/site-menu/spec.md` (added by `side-drawer`), "Menu button and drawer on every page", still requires on `/` a `button` and a `nav` "inside the header and before the site name link". It also says "the site name link stays centred". The change was planned before `side-drawer` integrated, so it never reconciled with this spec. This is blocking finding 1.

### Checks run
| Command | Result |
|---|---|
| `openspec validate card-box-home --strict` | valid |
| `npm run lint` | 0 errors, 0 warnings |
| `npm run format:check` | pass |
| `npm run check` | pass |
| `npm run test:unit` | 37 files, 382 tests passed |
| `npm run test:e2e -- e2e/home.spec.ts e2e/site.spec.ts e2e/recipe-page.spec.ts e2e/ingredient-page.spec.ts e2e/card-index.spec.ts e2e/site-menu.spec.ts e2e/ingredient-list.spec.ts` | **1 failed**, 58 passed |
| `npm run test:e2e -- e2e/bundle.spec.ts e2e/pwa.spec.ts e2e/server.spec.ts` | 12 passed |

`git status` was clean after the runs.

The failing test is `e2e/site-menu.spec.ts:31` ("on every page, in the header before the site name, with the popover markup"). It fails on `/`: the header has the ☰ button and the nav, but no `<a href="/">Ricettario collaborativo</a>`.

### Completeness
Tasks: 15/15. Requirements: 5/5 of `cookbook-home`, plus the `site-layout`, `site-urls` and `ingredient-page` deltas and the `home-page` removal. All are implemented in code, but the merge with `side-drawer` left the `site-menu` conflict.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence |
|---|---|---|---|
| Home route | Page served, No lists, Empty database | yes | `e2e/home.spec.ts`, `e2e/site.spec.ts:12,26` pass |
| Embroidered title | Title markup | yes | `src/routes/page.test.ts` |
| Embroidered title | Thread colours defined once | yes | `src/app.css.test.ts`; no hex or `rgb(` in `+page.svelte` |
| Embroidered title | Nothing from outside | yes | `e2e/home.spec.ts` |
| Recipe box link | Link markup, Label defined once | yes | `page.test.ts`, `app.css.test.ts` |
| Opening the box | Click decision | yes | `src/lib/home-box.test.ts`, `src/lib/home-box.ts:17` |
| Opening the box, Reduced motion | manual scenarios | not run | The code handles them: `src/routes/+page.svelte:75-82` for the click decision, `reset` and `pageshow` for Back. The README "Home" steps cover them. |
| Site header and identity | Header on the home, other page, error page | yes | `e2e/home.spec.ts`, `e2e/card-index.spec.ts`, `src/routes/+layout.svelte:13` |
| Site URLs | Home uses them, Recipe path is served, Card index path is served | yes | e2e pass |
| Ingredient page | Recipes listed, Several lines of one recipe, Other recipes not listed, No recipe, Collapsed by default | yes (no wording changes against the main spec beyond the order text) | `e2e/ingredient-page.spec.ts` passes |
| `site-menu` (unmodified) | "On every page" | **no** | `e2e/site-menu.spec.ts:31` fails on `/` |

### Quality
- `home-box.ts` is small and pure, and timings are defined once.
- The component only wires events and runs the animation, as `design.md` says. No dead code or out-of-scope changes. No new dependency.
- The `README.md` edits (Description, "Header and 404", new "Home" section) merged cleanly with the `side-drawer` text.

### Blocking findings
1. [spec] [behaviour] `src/routes/+layout.svelte:13`, `openspec/specs/site-menu/spec.md` ("Menu button and drawer on every page", scenario "On every page") and `e2e/site-menu.spec.ts:31-50`:
   - **What happens:** on `GET /` the header has no site-name link, so the unmodified `site-menu` scenario no longer holds and the e2e test fails.
   - **What is expected:** the change must keep the main-spec behaviour it does not modify. Otherwise it must modify `site-menu` with a delta spec. The delta would let `/` show the ☰ button and the nav with no site-name link. The change would also adjust `e2e/site-menu.spec.ts` for `/`: the menu parts, but not the link `<a href="/">Ricettario collaborativo</a>`. The wording "the site name link stays centred" would be adjusted for the home too.
   - **How to reproduce:** `npm run test:e2e -- e2e/site-menu.spec.ts` fails with "Expected: true, Received: false" for `/`.
2. [quality] `openspec/changes/card-box-home/` — the proposal's "Modified Capabilities" and `tasks.md` do not list `site-menu`, so the plan is incomplete after the integration of `side-drawer`. Whoever fixes finding 1 should add the `site-menu` delta and a task for the test.

### Non-blocking notes
- `reset()` in `src/routes/+page.svelte:15` cancels every animation in the document, not only the box's. This is harmless today, since only the home runs animations, but a narrower reset is safer.
- Manual scenarios (look, animation, reduced motion, back, bfcache) were not run: there is no browser here. They remain README steps for the human.
