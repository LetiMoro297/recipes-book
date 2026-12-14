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
