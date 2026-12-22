## Iteration 1 — 2026-12-22 — FAIL

One blocking finding, a documentation sentence in `README.md`. I found no behaviour defect, but I checked the interaction behaviour by reading the code, not in a browser (see the notes).

### Alignment
- Proposal, delta specs, design and tasks agree with each other and with ADR 0003.
- The delta specs do not contradict or duplicate the main specs. The modified requirements in `card-index` and `back-button` extend the existing ones; see the note on dropped wording.

### Checks run
| Command | Result |
|---|---|
| `openspec validate ingredient-side-card --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 839/839 pass (73 files) |
| `npm run test:e2e -- recipe-page card-index back-button ingredient-page` | 41/41 pass |

### Completeness
Tasks: 8/8. Requirements: 9/9.

### Scenarios
"Code" means satisfied according to the code, with no automated test because the spec makes it a manual step. All those manual steps are in `docs/manual-steps.md`.

Short names: `state` is `src/lib/ingredient-card-state.svelte.ts`, `schedario` is `src/routes/schedario/+page.svelte`, `recipe` is `src/routes/ricette/[id]/+page.svelte`.

| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Opening | From the card index | code | `state:30-36`, `schedario:154-159` |
| Opening | From the recipe page | code | `recipe:191-197`; focus uses `preventScroll` |
| Opening | Modified click | code | `state:31-32` |
| Opening | Plain links in the server HTML | yes | `page.test.ts` of the recipe page; `e2e/recipe-page.spec.ts:306` |
| Room | Pure function | yes | `state:8-9`; `ingredient-card-state.test.ts` |
| Room | Narrow screen | code | `state:32` |
| Room | Window narrowed while open | code | `state:47-49`, `recipe:48-51` |
| Content | Full ingredient | yes | `IngredientCard.svelte`; `IngredientCard.test.ts:23` |
| Content | Parts without data | yes | `IngredientCard.test.ts:51` |
| Content | Link to the full page | code | the card is component state, so Back returns without it |
| Look | Look | code | `src/app.css:110-168`; placement and height clear the recipe card, column and arrow by calculation |
| Replace | Replace | code | a single `id` in `state` |
| Closing | Click and Escape on a recipe page | code | `recipe:52-60`, `state:43-46` |
| Closing | Back with both cards open | code | `schedario:31-33`, `:254-257` |
| Accessibility | Keyboard | code | `state:36`, `:38-41` |
| Back button faded | Pressed with a card open | code | unchanged `<BackButton />` in the dialog |
| Back button faded | Ingredient card on a recipe page | code | `src/routes/+layout.svelte`, `state:44` |
| Card closing | Click outside and Escape | code | `schedario:91-102` |
| Card closing | Ingredient card first | code | `schedario:91-102` |

### Quality
- The code follows `design.md` and the conventions.
- No new dependency, no server code in the client (only a type import), no out-of-scope change.
- Cost signs and card styles are shared rather than duplicated.

### Blocking findings
1. [quality] `README.md:29` — The new sentence about the ingredient card was inserted just before "The card slides out of its tab and back into it (0.45 s, with the dimming)".
   - **What happens:** "The card" now reads as the ingredient card. That is false, since it appears at once (`proposal.md`, "Out of scope": no animation).
   - **Expected:** the existing description of the recipe card stays unambiguous. Move the new sentence after the animation and reduced-motion sentence, or write "The recipe card slides…".
   - **How to reproduce:** read `README.md`, lines 29-30.

### Non-blocking notes
- **Not run in a browser:** Playwright's bundled browser is not installed, and the installed Chrome failed to start inside the sandbox (`ProcessSingleton`). I did not bypass the sandbox. Clicks, keys, focus, placement and look still need the manual steps.
- **Dropped spec wording:** the `card-index` delta leaves out "so Forward reopens it and Back from the box does not" from the main requirement. Archiving would remove that sentence; consider keeping it.
- **Drag selection:** selecting text from inside the ingredient card and releasing outside probably counts as a click outside, because the click target becomes the common ancestor. The card would then close.
- **Repeated ids:** `src/routes/schedario/+page.server.ts` passes one id per ingredient of every card, repeats included, so the bound parameters grow with the number of recipes. A `new Set` would limit them to the number of ingredients.
- **Duplicated widths:** 32rem and 42rem are written in the pages' script and again in the CSS (`IndexCard.svelte`, `.card-slot`, `.page`). Changing one would silently break the room rule.

Temporary files: none left. I removed the two empty folders from my browser launch attempt; shared tool caches in `$TMPDIR` are untouched.

## Iteration 2 — 2026-12-22 — PASS

No blocking findings. I had no browser, so the manual scenarios are checked by reading the code only, not by running them.

### Alignment
- The proposal, delta specs, design and tasks agree with each other.
- The two modified requirements keep their existing wording and scenarios and only add to them.
- I found no conflict with `recipe-page` ("name as a link"), `card-index` "Card ingredients", `shopping-list` Esc handling or ADR 0003.

### Checks run
| Command | Result |
|---|---|
| `openspec validate ingredient-side-card --strict` | valid |
| `npm run lint` | no output |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 839/839 passed, 73 files |
| `npm run test:e2e -- recipe-page card-index back-button ingredient-page` | 41/41 passed |
| `git status --short` | clean |

### Completeness
Tasks: 8/8. Requirements: 9/9 (7 added, 2 modified).

### Scenarios
`state` = `src/lib/ingredient-card-state.svelte.ts`, `recipe` = `src/routes/ricette/[id]/+page.svelte`, `box` = `src/routes/schedario/+page.svelte`. "Manual" = step in `docs/manual-steps.md` (from line 129), as `design.md` accepts because there is no DOM test environment.

| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Opening | From the card index | yes (code) | `box:155-159`, `state:30-37`; manual |
| Opening | From the recipe page | yes (code) | `recipe:189-198,227-229`; manual |
| Opening | Modified click | yes (code) | `state:31-32`; manual |
| Opening | Plain links in server HTML | yes | `page.test.ts` (recipe), `e2e/recipe-page.spec.ts:306` |
| Room | Pure function | yes | `state:9-10`, `ingredient-card-state.test.ts` |
| Room | Narrow screen | yes (code) | `state:32`; manual |
| Room | Narrowed while open | yes (code) | `state:47-49`, `recipe:48-51`; manual |
| Content | Full ingredient | yes | `IngredientCard.svelte`, `IngredientCard.test.ts` |
| Content | Parts without data | yes | `IngredientCard.test.ts` |
| Content | Link to the full page | yes (code) | component state only, gone on return; manual |
| Look | Look | yes (CSS) | `src/app.css:109-168`, `.beside` rules (sizes below); manual |
| Replace | Replace | yes (code) | `state:34`; manual |
| Closing | Click and Escape on recipe page | yes (code) | `recipe:52-60`, `state:43-46`; manual |
| Closing | Back with both cards | yes (code) | `box:31-33`; manual |
| Accessibility | Keyboard | yes (code) | `state:36-41`; manual |
| Back button faded | Card open on `/schedario` | yes | `box:160`, existing tests; manual |
| Back button faded | Card on recipe page | yes (code) | `+layout.svelte:13-14,29`, `recipe:47-51`; manual |
| Card closing | Click outside and Escape | yes (code) | `box:91-102`; manual |
| Card closing | Ingredient card first | yes (code) | `box:92,100`; manual |

Sizes: with the global `border-box`, the card ends at most 18rem right of the content, so it fits at both thresholds. At maximum height its bottom is 5rem above the viewport edge, and the arrow's top is at 4.5rem, so they don't overlap.

### Quality
The code follows `design.md` and the conventions. It adds no dependency and nothing out of scope, and I found no dead code.

### Blocking findings
None.

### Non-blocking notes
1. **Tap outside on iPad (not verified):** `recipe:82` closes the card through a `window` click listener. iOS Safari may not send `click` there for taps on non-interactive content. A wide iPad (1366 px) has room for the card, so it is worth one try on a real device.
2. **Scroll position:** the `<section>` is reused on replace, so a card scrolled down stays scrolled when another ingredient is shown.
3. **Text selection:** a drag that starts inside the ingredient card and ends outside it probably counts as an outside click and closes it.
4. **Repeated code:** the capitalised diet badge (`IngredientCard.svelte:30`) now exists three times, also on the recipe page (`:93`) and the ingredient page (`:25`). `.label { font-weight: 600 }` is also in both card components.
5. **Large catalogue:** `src/routes/schedario/+page.server.ts:7` passes ingredient ids with duplicates into two `inArray` queries. A `new Set` would avoid reaching SQLite's bound-variable limit with thousands of recipes.
6. **Spec purpose:** the Purpose of `openspec/specs/back-button/spec.md` mentions the faded arrow only for the card index. It will be slightly out of date after the archive.

Temporary files: none left
