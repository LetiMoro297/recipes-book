# Evaluation: card-index

## Iteration 1 — 2026-12-10 — PASS

### Alignment
The proposal, delta specs, design and tasks agree with each other. The `site-layout` "Back link" and `site-urls` "URL scheme" requirements are modified cleanly against the main specs. Nothing contradicts or duplicates an existing requirement. ADR 0003 is updated in line with the proposal: box of cards, index title, diet colours, embroidered title, reduced motion. `openspec validate --strict` passes.

### Checks run
| Command | Result |
|---|---|
| `openspec validate card-index --strict` | valid |
| `npm run lint` | pass (exit 0) |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 32 files, 365 tests passed |
| `npm run test:e2e -- e2e/card-index.spec.ts e2e/recipe-page.spec.ts e2e/ingredient-page.spec.ts e2e/site.spec.ts` | 49 passed |
| `git status --short` | clean |

### Completeness
Tasks: 16/16. Requirements: 9/9 (card-index 7, site-layout 1, site-urls 1).

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Card index route | Page served | yes | `src/routes/schedario/+page.svelte:33-37`; `e2e/card-index.spec.ts:52`, `page.test.ts:57` |
| Card index route | Reflects the database | yes | `+page.server.ts:4`; `e2e/card-index.spec.ts:104` |
| Card index route | Texts are text | yes | `e2e/card-index.spec.ts:82`, `page.test.ts:109`, `IndexCard.test.ts:135` |
| Letter dividers | Empty database | yes | `card-index.ts:16-22`; `e2e/card-index.spec.ts:115`, `card-index.test.ts` "26 letters", `page.test.ts:65` |
| Letter dividers | Empty letters still shown | yes | `card-index.test.ts` "keeps the empty letters", `page.test.ts:71` |
| Filing and order | Filed by index title / Sorted within a letter / Accented letter / Equal keys by id | yes | `card-index.ts:12-22`, `catalog.ts` `listCards`; `card-index.test.ts`, `page.test.ts:77`, `catalog.test.ts:241`, `e2e/card-index.spec.ts:62` |
| Recipe tabs | Index part in bold / Whole title / In the middle / Repeated | yes | `card-index.ts:25-33`, `+page.svelte:48-50`; `card-index.test.ts` titleParts, `page.test.ts:92` |
| Recipe tabs | Diet colour | yes | `+page.svelte:48`; `page.test.ts:92`, `e2e/card-index.spec.ts:62` |
| Opening and closing | Card from the address | yes | `card-index.ts:41-44`; `card-index.test.ts` "opens the card named by the hash" |
| Opening and closing | Server-rendered box | yes | `e2e/card-index.spec.ts:77`, `page.test.ts:115` |
| Opening and closing | Open/Back/Forward, Click outside and Escape, Direct address, Unknown id (manual) | code consistent; not run | `+page.svelte:11-30,58-70`; README "Card index" |
| Card content | Full card | yes | `IndexCard.svelte:13-62`; `IndexCard.test.ts:37` |
| Card content | Ingredients once, linked, without quantities | yes | `card-index.ts:36-38`, `catalog.ts` `listCards`; `IndexCard.test.ts:64`, `catalog.test.ts:209` |
| Card content | Times and difficulty | yes | `IndexCard.test.ts:83` (also `cookMinutes: 0`) |
| Card content | Parts left out without data | yes | `IndexCard.test.ts:93` |
| Card content | Not on the card | yes | `IndexCard.test.ts:99`, `catalog.test.ts:209` (exact field set) |
| Card content | Link to the recipe page | yes | `IndexCard.svelte:58-61`; `IndexCard.test.ts:120` |
| Card content | Allergens in EU order | yes | `IndexCard.test.ts:126` |
| Card look | Diet of the card | yes | `IndexCard.test.ts` `it.each` diets |
| Card look | Paper, colours and tape (manual) | code consistent; not run | `IndexCard.svelte` styles (CSS gradient, no `data:` URL); README |
| Card index look | Nothing from outside | yes | `e2e/card-index.spec.ts:88` |
| Card index look | Box and scroll, Phone (manual) | code consistent; not run | README "Card index" |
| Back link (site-layout) | On the two pages | yes | `ricette/[id]/+page.svelte:51`, `ingredienti/[id]/+page.svelte:32`; `e2e/recipe-page.spec.ts:143`, `e2e/ingredient-page.spec.ts:173`, `ricette/[id]/page.test.ts:65` |
| Back link | Not elsewhere | yes | `e2e/site.spec.ts:46` |
| Back link | One definition | yes | `labels.ts:9-10`; `src/app.css.test.ts:68` |
| Back link | Look (manual) | not run | README "Back link" updated |
| URL scheme | Paths built | yes | `urls.ts:16-17`; `urls.test.ts:5` |
| URL scheme | Card index path is served | yes | `e2e/card-index.spec.ts:52` |
| URL scheme | Other scenarios (unchanged) | yes | e2e `site.spec.ts`, `recipe-page.spec.ts`, `ingredient-page.spec.ts` pass |

### Quality
- The code follows `design.md`:
  - The filing, ordering, bold-part, ingredient and hash logic are pure functions in `src/lib/card-index.ts`.
  - The card is a single component inside one `{#if}`, wrapped in a modal `<dialog>`.
  - `Difficulty.svelte` was moved out of the recipe page unchanged.
  - `BackLink` now takes `href` and `label` as props.
- No new dependency and no schema change.
- No dead code was found and nothing outside the scope was changed.
- The paper texture uses CSS gradients and the tape uses pseudo-elements, with no `data:` URL.
- README (Description, Back link, Card index manual steps) and ADR 0003 are updated.

### Blocking findings
None.

### Non-blocking notes
1. `src/routes/schedario/+page.svelte:29`: `goto(cardIndexPath, { replace: true, reset: false })` does not match `design.md`, which says `{ replaceState: true, noScroll: true, keepFocus: true }`. The code is correct: SvelteKit 3.5 marks `replaceState` as deprecated, and `reset: false` keeps both scroll and focus. Only the design text is out of date.
2. `src/routes/schedario/+page.svelte:48`: `fromTab` is set on every `click` on a tab, including Cmd/Ctrl-clicks that open a new browser tab and do not navigate this page. The flag then stays `true` until a card closes, so a card reopened later with Forward closes with `history.back()` instead of `goto(..., replace)`. The spec does not define the Forward case and the result is still reasonable, but the design intends the flag to mean "opened from a tab in this page".
3. `src/routes/ingredienti/[id]/+page.svelte:32` writes `href="/"` as a literal. This is allowed: the design says so, and the URL-scheme requirement does not list `/`. But it is the only path not taken from `src/lib/urls.ts`.
4. `src/lib/IndexCard.test.ts:64` does not check that "6" is absent, as the scenario lists. This matters little: `Card` has no quantity field, and `catalog.test.ts:209` checks the exact card shape.
5. The proposal's Impact section lists `e2e/ingredient-page.spec.ts` as changed, but it is unchanged. That matches task 4.2 ("unchanged in meaning").
6. Long tab titles have no `overflow-wrap`. A very long single word at 360 px could cause horizontal scrolling. This is unlikely with Italian titles and is part of the manual "Phone" step.
7. I did not run the client-side scenarios (hash, history, dialog, look, 360 px). By design they are manual steps in `README.md`, and they still need checking in a browser.
