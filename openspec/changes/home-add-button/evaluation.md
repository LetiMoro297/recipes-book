## Iteration 1 — 2026-12-22 — PASS

No blocking findings. I had no browser, so the manual scenarios were checked only by reading the code.

### Alignment
- Proposal, design, tasks and delta specs agree with each other and with the code.
- The deltas update every main-spec statement about the "Aggiungi" menu entry and the single home link. I found no conflict with the other specs.
- In `site-add-wizard`, "Choice page" is removed and re-added as "Add choice page". The page behaves the same; only the way in changes.

### Checks run
| Command | Result |
|---|---|
| `openspec validate home-add-button --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 771/771 |
| `npm run test:e2e -- e2e/home.spec.ts e2e/site-menu.spec.ts e2e/add-wizard.spec.ts` | 22/22 |
| `npm run test:e2e -- e2e/site.spec.ts e2e/pwa.spec.ts` | 13/13 |
| `git status --short` after the e2e runs | clean |

`e2e/site.spec.ts` is not in task 3.3, but it covers the home scenarios "No lists" and "Empty database".

### Completeness
Tasks: 7/7. Requirements: 10/10 added or modified; the one removal is replaced.

### Scenarios
"Manual" means the step is in `docs/manual-steps.md` and the code supports it, but nobody ran it in a browser.

| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Add button on the home | Markup | yes | `src/routes/+page.svelte:133`; `e2e/home.spec.ts:64`, `src/routes/page.test.ts:43` |
| Add button on the home | Only on the home | yes | button only in `+page.svelte`; `e2e/home.spec.ts:74` |
| Add button on the home | Without JavaScript, keyboard | manual | plain `<a>` after the box; `.add:focus-visible` at `+page.svelte:223` |
| Add button position and look | Rule in the home | yes | `+page.svelte:207-226`; `page.test.ts:50` |
| Add button position and look | Look | manual | fixed, 1rem from the left and bottom |
| Add button under the box zoom | Zoom covers the button | manual | no `z-index` on `.add`; the box has 1, the top view 2 |
| Home route | Page served | yes | `e2e/home.spec.ts:10`, `:64` |
| Home route | No lists | yes | `e2e/site.spec.ts:22` |
| Home route | Empty database | yes | `e2e/site.spec.ts:38`; the button does not depend on data |
| Recipe box link markup | Link markup | yes | `page.test.ts:22`, `e2e/home.spec.ts:27` |
| Recipe box link markup | Label defined once | yes | `src/app.css.test.ts:116-117` |
| Add choice page | Page over HTTP | yes | `e2e/add-wizard.spec.ts:34` |
| Add choice page | Home button leads to it | manual | `href={addPath}` |
| Current page in the menu | Current entry | yes | `src/lib/site-menu.ts:4-7`; `e2e/site-menu.spec.ts:65` |
| Current page in the menu | From the path | yes | `src/lib/site-menu.test.ts` |
| Current page in the menu | Looks different | manual | style unchanged |
| Menu button | On every page | yes | `e2e/site-menu.spec.ts:52`, `src/lib/SiteMenu.test.ts` |
| Menu drawer content | On every page | yes | `e2e/site-menu.spec.ts:49` (no `/aggiungi` in the `nav`) |
| Menu shared component and texts | One definition | yes | `src/app.css.test.ts:67`, `:90` |

### Quality
The code follows `design.md`. It adds no dependency and no dead code, and `addLabel` and `addPath` are still used.

### Blocking findings
None.

### Non-blocking notes
1. **Click during the box animation** (`src/routes/+page.svelte:63-75`, `:133`). Read from the code, not reproduced.
   - If "+ Aggiungi" is activated early in the zoom, before the box covers it (or by keyboard during the zoom), the pending `goto(cardIndexPath)` would still run. The user would land on `/schedario` instead of `/aggiungi`.
   - During the lid phase the link should work: the unmounted `box` makes `open()` fail, and the error is caught.
   - `open()` is unchanged and the ☰ menu links can probably hit the same race, but the button adds a one-click path. No requirement covers it. Cancelling the pending `goto` when the page is left would fix it.
2. **Test guard is looser than its comment** (`src/app.css.test.ts:57-60`). The comment allows minimums in rem, but the regex rejects only `min-height: 100%`, `100vh` and `100dvh`. Values such as `100svh`, `90vh` or `calc(100% - 1rem)` now pass. Rejecting any `min-height` not in rem would keep the guard.
3. **Short viewports** (for example a phone in landscape). The fixed button can cover the lower left of the box, and there is no extra bottom padding to scroll it clear. `design.md` already lists this risk; worth a look during the manual "Button look" step.
4. **`README.md:18`**. "At its bottom left" follows a sentence about the box, so it reads as the box's bottom left. "At the bottom left of the screen" is clearer.

## Iteration 2 — 2026-12-22 — PASS

No blocking findings. The manual scenarios were not run, because there is no browser here.

### Alignment
- Proposal, delta specs, design and tasks agree with each other and with ADR 0003.
- The main-spec requirements that mention the "Aggiungi" menu entry are all modified or removed by the deltas.

### Checks run
| Command | Result |
|---|---|
| `openspec validate home-add-button --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 773/773 pass (69 files) |
| `npm run test:e2e -- e2e/home.spec.ts e2e/site-menu.spec.ts e2e/add-wizard.spec.ts` | 22/22 pass |
| `git status --short` | clean |

### Completeness
Tasks: 10/10. Requirements: 11/11 added or modified, plus "Choice page" removed and replaced.

### Scenarios
"Manual" means the step is in `docs/manual-steps.md`; "Yes (code)" means I judged it by reading the code only.

| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Add button on the home | Markup | Yes | `src/routes/+page.svelte:138`; `page.test.ts`, `e2e/home.spec.ts:64` |
| | Only on the home | Yes | `e2e/home.spec.ts:74` |
| | No JavaScript and keyboard | Yes (code) | plain `<a>` after the box; manual |
| Position and look | Rule in the home | Yes | `.add` rules; `page.test.ts` |
| | Look | Yes (code) | manual |
| Under the box zoom | Zoom covers the button | Yes (code) | `.add` has no `z-index`, the zoom layers have 1 and 2; manual |
| Leaving while the box opens | Add button during the opening | Yes (code) | `+page.svelte:26-28`, `:89`; unit test of the reset; manual |
| | Other ways of leaving | Yes (code) | same |
| Home route | Page served, No lists, Empty database | Yes | page reads no data; unit and e2e tests of `/` |
| Recipe box link markup | Link markup, Label defined once | Yes | `page.test.ts`, `e2e/home.spec.ts:27` |
| Add choice page | Page over HTTP | Yes | `e2e/add-wizard.spec.ts:34` |
| | Home button leads to it | Yes (code) | manual |
| Current page in the menu | Current entry, from the path | Yes | `site-menu.test.ts`, `SiteMenu.test.ts`, `e2e/site-menu.spec.ts:65` |
| | Looks different | Yes (code) | style unchanged; manual |
| Menu button, drawer content | On every page | Yes | `src/lib/site-menu.ts`; `e2e/site-menu.spec.ts:52` |
| Menu shared component and texts | One definition | Yes | `addLabel` stays in `labels.ts`; the layout is unchanged |

### Quality
- The code follows `design.md` and adds no dependency.
- `reset()` cancels all animations on the document at every navigation that is not a `goto`. The menu closes in `afterNavigate`, which runs later, so its slide-out is not cut off.

### Blocking findings
None.

### Non-blocking notes
1. `src/app.css.test.ts:57-60`: the guard was narrowed from any `min-height` to `100dvh`, `100vh` or `min-height: 100%`. It now lets through `min-height: 100svh` or `100lvh`, which would break "no page component sets a fixed height … to fill the screen" (`site-layout`). The change is needed for the button's `3.5rem`, but the proposal's Impact doesn't list this file. Adding `svh` and `lvh` to the pattern would close the gap.
2. `src/routes/+page.svelte:21`: the `?.` in `box?.removeAttribute` seems to be there only for the unit test, which calls the callback with no element. In the browser `box` is bound whenever a navigation can start.
3. "Leaving the home while the box opens" says it overrides "Box opening click". A `MODIFIED` delta of that requirement would keep the main spec from stating both after the archive.
4. The manual checks for leaving during the opening (slow network, browser Back) are the only end-to-end proof of that behaviour, so they are worth running.

Temporary files: none left.
