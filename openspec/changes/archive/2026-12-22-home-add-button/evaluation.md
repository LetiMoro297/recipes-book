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
## Iteration 3 — 2026-12-22 — FAIL

### Alignment
- The proposal, design, tasks and three delta specs agree with each other and with ADR 0003.
- Each modified requirement keeps all the scenarios of its main-spec version.
- No other main spec still requires the "Aggiungi" menu entry outside what the deltas replace.

### Checks run
| Command | Result |
|---|---|
| `openspec validate home-add-button --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 71 files, 812 tests passed |
| `npm run test:e2e -- e2e/home.spec.ts e2e/site-menu.spec.ts e2e/add-wizard.spec.ts` | 25 passed |
| `git status --short` | clean |

### Completeness
Tasks: 10/10. Requirements: 10/11; "Leaving the home while the box opens" is only partly implemented (finding 1).

### Scenarios
Manual scenarios were not run in a browser. "Code" means I checked them by reading the code.

| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Add button on the home | Markup | yes | `src/routes/+page.svelte:143`; `e2e/home.spec.ts:64`, `src/routes/page.test.ts:46` |
| | Only on the home | yes | `e2e/home.spec.ts:74` |
| | Without JavaScript and by keyboard (manual) | code | plain `<a>`, `+page.svelte:143`, `:230`; manual step present |
| Add button position and look | Rule in the home | yes | `+page.svelte:214-233`; `page.test.ts:53` |
| | Look (manual) | code | `+page.svelte:214-229`; manual step present |
| Add button under the box zoom | Zoom covers the button (manual) | code | `+page.svelte:185`, `:239`; manual step present |
| Leaving the home while the box opens | Add button during the opening (manual) | code, single click only | `+page.svelte:34-36`; `page.test.ts:72` |
| | Other ways of leaving (manual) | code, single action only | same; see finding 1 |
| Home route | Page served | yes | `e2e/home.spec.ts:10`, `:64` |
| | No lists / Empty database | yes | `e2e/home.spec.ts:10`, `:27` |
| Recipe box link markup | Link markup | yes | `e2e/home.spec.ts:27` |
| | Label defined once | yes | `src/app.css.test.ts:116-117` |
| Add choice page | Page over HTTP | yes | `e2e/add-wizard.spec.ts:48` |
| | Home button leads to it (manual) | code | `+page.svelte:143`; manual step present |
| Current page in the menu | Current entry | yes | `e2e/site-menu.spec.ts:65` |
| | From the path | yes | `src/lib/site-menu.test.ts:4` |
| | Looks different (manual) | code | manual step updated |
| Menu button / Menu drawer content | On every page | yes | `src/lib/site-menu.ts:4-7`; `e2e/site-menu.spec.ts:52` |
| Menu shared component and texts | One definition | yes | `site-menu.ts` imports from `labels.ts`; layout unchanged |

### Quality
The change follows `design.md` and the conventions. It adds no dependency, and I found no dead code and nothing outside the scope.

### Blocking findings
1. **[behaviour]** `src/routes/+page.svelte:34-36`: leaving does not cancel the opening if another navigation is already pending.
   - **Cause:** SvelteKit does not call `beforeNavigate` while a navigation is in progress (`node_modules/@sveltejs/kit/src/runtime/client/client.js:1902-1908`, `if (!is_navigating)`; its own comment says so). `reset()` therefore never runs, and the `goto` at `+page.svelte:85` replaces the person's navigation.
   - **To reproduce** (from reading the code, not run in a browser):
     1. Throttle the network so that `/aggiungi` and `/ingredienti` take more than 2 seconds.
     2. Click "+ Aggiungi". The home stays on screen while the page loads.
     3. Click the box. The opening starts.
     4. While it is opening, choose "Ingredienti" from the menu, click "+ Aggiungi" again, or press Back.
   - **What happens:** the animation goes on and the person ends on `/schedario`.
   - **Expected:** the requirement "Leaving the home while the box opens" says leaving SHALL cancel the pending navigation, and the person stays where they went, also when the page is slow.
   - **Related case:** after steps 2 and 3 only, if `/aggiungi` arrives during the zoom, the opening's `goto` may still run and move the person on to `/schedario`. This depends on timing, and design.md notes that animations of removed elements still finish.
   - **Also needed:** a manual step, and a test where possible, for a box click while a navigation is already pending.

### Non-blocking notes
- `src/app.css.test.ts:58-60`: the guard was rightly relaxed to allow the button's `min-height: 3.5rem`, but it now lets through full-height values such as `min-height: 90%`, `50vh` or `100svh`. Forbidding any non-`rem` `min-height` would be tighter.
- `+page.svelte:29`: `box?.` seems needed only because the unit test calls the callback with no bound element. A short comment would explain it.
- `page.test.ts:72-88`: `vi.unstubAllGlobals()` is skipped if an assertion fails; `onTestFinished` or `afterEach` would be safer.
- `+page.svelte:214-217`: on short viewports, such as a phone in landscape, the fixed button may cover a corner of the box, because `main.page` has only 2rem of bottom padding. `design.md` lists this risk; the manual step checks only widths, so a short height would be worth adding.
- The "Leaving" requirement says it overrides "Box opening click" but does not modify that requirement's text, so the main spec will hold the exception only in the new one.

Temporary files: none left
## Iteration 4 — 2026-12-22 — FAIL

### Alignment
- Proposal, design, tasks and delta specs agree with each other.
- One main requirement, "Box click decision", is now wrong and no delta modifies it (blocking finding 2).
- I found no conflict with the ADRs. `openspec validate --strict` passes.

### Checks run
| Command | Result |
|---|---|
| `openspec validate home-add-button --strict` | pass |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | pass, 0 errors, 0 warnings |
| `npm run test:unit` | pass, 813/813 |
| `npm run test:e2e -- e2e/home.spec.ts e2e/site-menu.spec.ts e2e/add-wizard.spec.ts` | pass, 25/25 |
| Headless Chrome script for the pending-navigation cases | **not run**: Chrome does not start in the sandbox |
| `git status --short` | clean |

I did not retry Chrome outside the sandbox, because it writes to the user's Chrome profile folder. Finding 1 comes from tracing the app and SvelteKit 3.5.0 router code, not from a browser run. None of the manual scenarios was run.

### Completeness
Tasks: 13/13. Requirements: 11/12 added or modified; "Box click while a page is loading" is only partly met. The removed "Choice page" is replaced by "Add choice page".

### Scenarios
"Manual" means a step exists in `docs/manual-steps.md` and I checked the scenario by reading the code only.

| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Add button on the home | Markup | yes | `+page.svelte` add link; `e2e/home.spec.ts:64`, `page.test.ts` |
| | Only on the home | yes | `e2e/home.spec.ts:74` |
| | Without JavaScript and by keyboard | by reading | plain `<a href>`; manual |
| Position and look | Rule in the home | yes | `.add` rules in `+page.svelte`; `page.test.ts` |
| | Look | not verified | manual |
| Under the box zoom | Zoom covers the button | by reading | no `z-index` on `.add`; manual |
| Leaving while the box opens | Add button during the opening | by reading | `+page.svelte:36-38`; manual, reset tested in `page.test.ts` |
| | Other ways of leaving | by reading | same |
| Box click while loading | While a link is loading | by reading | `+page.svelte:46-55`; manual |
| | Leaving again during that opening | by reading | `+page.svelte:36-38`; manual |
| | While Back is loading | **no, on a second click** | finding 1 |
| Home route | Page served, No lists, Empty database | yes | `e2e/home.spec.ts` |
| Recipe box link markup | Link markup, Label defined once | yes | `e2e/home.spec.ts:27`, `page.test.ts` |
| Add choice page | Page over HTTP | yes | `e2e/add-wizard.spec.ts:48` |
| | Home button leads to it | by reading | manual |
| Current page in the menu | Current entry, from the path | yes | `site-menu.ts:4-7`; `e2e/site-menu.spec.ts:65`, `site-menu.test.ts` |
| | Looks different | not verified | manual |
| Menu button, drawer content | On every page | yes | `e2e/site-menu.spec.ts:52` |
| Menu shared component and texts | One definition | yes | `site-menu.ts`, `labels.ts` |

### Quality
The code follows `design.md`, adds no dependency and stays in scope. The `min-height` exception in `src/app.css.test.ts` is justified by the button.

### Blocking findings
1. **[behaviour]** `src/routes/+page.svelte:106` (with `:46-50`): a second box click while Back is loading rewrites the history.
   - **How to reproduce:** with a throttled network, open a home reached from `/ingredienti`, press the browser's Back, then click the box twice.
   - **What happens:**
     - The first click returns `follow`. SvelteKit starts a `link` navigation to `/schedario`, and the home stays on screen while it loads.
     - On the second click `navigating.type` is `'link'`, so `backPending` is false and the box animates.
     - The address is still `/ingredienti`, because Back already changed it. `goto('/', { replace: true })` therefore overwrites that entry (SvelteKit `client.js:2125` uses `history.replaceState`).
     - The history ends as `/`, `/schedario`, and `/ingredienti` is lost.
   - **Also affected:** Back, then "+ Aggiungi", then the box takes the same path.
   - **Expected:** the spec says that with a pending Back, `/schedario` opens with no animation and the history is left intact. `design.md` rules out replacing the entry for the same reason.
   - **Possible fix:** treat a pending navigation as not supersedable whenever `location.pathname !== '/'`, instead of looking only at the latest navigation's type. Add a unit test for this and a second click to the manual step.

2. **[spec]** `openspec/specs/cookbook-home/spec.md:95`, "Box click decision": the delta does not modify it.
   - **What happens:** it says the decision comes from the button, the modifier keys, reduced motion and whether the box is already opening. `src/lib/home-box.ts:15-24` now also takes `backPending`. A plain primary click with all the listed inputs off can return `follow`, while the requirement's scenario says `animate`.
   - **Expected:** a MODIFIED delta that includes the pending-Back input and its result. "Box opening click" could mention the same exception.
   - **How to reproduce:** compare the requirement with `src/lib/home-box.test.ts`, test "follows the link, with no opening, while a Back is pending".

### Non-blocking notes
- No automated test covers the superseding branch of `open()` (`+page.svelte:46-55`) or how `onclick` computes `backPending`. Both can be tested with mocks for `goto` and `navigating`.
- `+page.svelte:30-31`: the `box?.` and its comment change production code only for the unit test.
- The fixed button may overlap the box on a short screen (`design.md`, Risks). This needs the manual check.

Temporary files: none left
