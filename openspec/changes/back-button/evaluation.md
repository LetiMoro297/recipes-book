# Evaluation: back-button

## Iteration 1 — 2026-12-17 — PASS

### Alignment
- The proposal, design, tasks and the three delta specs (`back-button`, `card-index`, `site-layout`) agree with each other.
- The modified requirements match the main specs. `openspec validate back-button --strict` passes.
- The `ingredient-list` main spec ("page content has no back link") still holds, because the e2e test now looks only at `<main>`.
- No ADR is contradicted. ADR 0003 (palette only, no image file) is respected.

### Checks run
| Command | Result |
|---|---|
| `openspec validate back-button --strict` | valid |
| `npm run lint` | no output (clean) |
| `npm run format:check` | all files formatted |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 42 files, 412 tests passed |
| `npm run build` | ok |
| `npm run test:e2e` (whole suite, not only the change's files) | 83 passed |
| `git status` after all runs | clean |

### Completeness
Tasks: 14/15. Requirements: 4/4.
- Task 6.2 (the manual scenarios) is unticked. The task says that without a browser the hand-over states they were not seen. Nothing in the repository shows they were seen, so the human has to check them (see the note below).
- I did not verify the "make `goBack()` fail temporarily" step of task 1.3. It leaves no trace.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Back button on every page but the home | Present on every page but the home | yes | `e2e/back-button.spec.ts:30` covers five pages: exactly once, after `</main>`, not in `<header>`. The layout renders it at `src/routes/+layout.svelte:22`. |
| Back button on every page but the home | Absent on the home | yes | `e2e/back-button.spec.ts:38`; the layout condition `page.route.id !== '/' \|\| page.error`. |
| Back button on every page but the home | One definition | yes | "Indietro" appears only at `src/lib/labels.ts:14` outside the tests. `BackButton` is rendered only by the layout and by `schedario/+page.svelte:130`. |
| Back button look | Rule in the component | yes | `src/lib/BackButton.svelte:17-41` and `src/lib/BackButton.test.ts:16`. |
| Back button look | Look (manual) | not seen | README "Back button › Look". |
| Back button behaviour | Previous page | yes | `src/lib/back.test.ts:12` and `src/lib/back.ts:10-13`. |
| Back button behaviour | No previous page | yes | `src/lib/back.test.ts:22`: `canGoBack` false, and no `navigation` object. |
| Back button behaviour | Which clicks are taken over | yes | `src/lib/back.test.ts:47`, results `[true, false, false, false, false, false]`. |
| Back button behaviour | Back through the site, Opened directly, Without JavaScript (manual) | not seen | README bullets exist. The code path is `src/lib/BackButton.svelte:7-11`. |
| Closes the open card | Button inside the dialog | yes | `schedario/+page.svelte:130` and `schedario/page.test.ts:136`. `BackButton.svelte:10` uses `onback ?? goBack`. |
| Closes the open card | Opened from a tab, Opened from the address, Above the dimming (manual) | not seen | README bullets exist. `close()` already does `history.back()` or `goto(..., { replace: true })`. |
| `card-index`: Opening and closing the card | Back button closes the card | yes | Same wiring as above. |
| `site-layout`: Back link | Not elsewhere | yes | `e2e/site.spec.ts:18` checks only `<main>`, and asserts it is non-empty. |

### Quality
- The code follows `design.md` and the task text: a link to `/` with a click handler, the Navigation API read through `globalThis`, and `onback` defaulting to `goBack`.
- No `transform`, `filter` or `contain` is set on the `dialog`. The only `transform` is on `.card-slot` (the `extract` transition), which is a sibling of the button, so `position: fixed` is unaffected.
- A click on the button inside the dialog does not trigger the dialog's "click outside" handler, because the click target is not the dialog.
- There is no dead code, no new dependency, and no change outside the scope. The README is updated in the description, in "Back link" and in a new "Back button" manual section.

### Blocking findings
None.

### Non-blocking notes
- Task 6.2 is still unticked. Nobody has checked the seven manual scenarios (look, back through the site, opened directly, without JavaScript, card from a tab, card from the address, above the dimming) in a real browser. The human has to do that by eye before the merge.
- The e2e tests are HTTP-level only, as the project defines them. The click behaviour (`goBack`, `close` via the dialog button) is covered by unit tests and by the wiring check in `page.test.ts`, not by a real browser.

## Iteration 2 — 2026-12-17 — PASS

### Alignment
The proposal, design, tasks and the three delta specs agree with each other and with the main specs.
- `site-layout` "Back link" and `card-index` "Opening and closing the card" are MODIFIED with their full text, and the changes are the intended ones.
- `back-button` is new, and no ADR conflicts with it.
- Sections 1–6 of `tasks.md` still describe the first design (a "←" in a span). Sections 7–8 replace it with the SVG. The artifacts are consistent as a whole.

### Checks run
| Command | Result |
|---|---|
| `openspec validate back-button --strict` | valid |
| `npm run lint` | no output (clean) |
| `npm run format:check` | all files formatted |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 42 files, 412 tests passed |
| `npm run build` | ok |
| `npm run test:e2e -- e2e/back-button.spec.ts e2e/site.spec.ts e2e/ingredient-list.spec.ts e2e/site-menu.spec.ts` | 17 passed |
| `npm run test:e2e -- e2e/recipe-page.spec.ts e2e/ingredient-page.spec.ts` | 30 passed |
| `git status` after all runs | clean |

### Completeness
Tasks: 21/23. Requirements: 4/4 (all four in `back-button`, plus the two MODIFIED requirements).
- 6.2 and 7.5 are unticked. Both are conditional ("if a browser is available") and need a browser. The project has none (`playwright.config.ts` has no browser projects), so I could not do them either. This is not blocking, but the human must check by eye.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence |
|---|---|---|---|
| Back button on every page but the home | Present on every page but the home | yes | `e2e/back-button.spec.ts:32-47`, `src/routes/+layout.svelte:22`; button is after `</main>`, once, not in the header, SVG has `aria-hidden`, `fill="none"` and `stroke="currentColor"` |
| | Absent on the home | yes | `e2e/back-button.spec.ts:49` |
| | One definition | yes | `Indietro` appears only in `src/lib/labels.ts:14` outside tests; only the layout and `schedario/+page.svelte` render the button |
| Back button look | Rule in the component | yes | `src/lib/BackButton.svelte:29-52`: fixed at right and bottom 1rem, radius 0.5rem, 3.5rem square, `svg` 2.25rem, paper and ink variables, accent `:focus-visible`, no `#` literal; `src/lib/BackButton.test.ts:23` |
| | Look (manual) | not seen | no browser. The path geometry follows `design.md`: chevron tip at 4,8 with a 90° angle, shaft, arc turning clockwise, then down, about 16×17 |
| Back button behaviour | Previous page / No previous page | yes | `src/lib/back.ts:10-14`; `src/lib/back.test.ts:13-35` |
| | Which clicks are taken over | yes | `src/lib/back.ts:4`; `src/lib/back.test.ts:48` |
| | Back through the site / Opened directly / Without JavaScript (manual) | not seen | no browser. The code path is the link with `href="/"` plus `goBack()` |
| Closes the open card | Button inside the dialog | yes | `src/routes/schedario/+page.svelte:130`; `src/routes/schedario/page.test.ts:136`. `dialog` has no `transform`, `filter` or `contain`. Only `.card-slot` has the animated transform, so `position: fixed` holds. A click on the button is not a click outside, because its `target` is not the dialog |
| | Opened from a tab / from the address / Above the dimming (manual) | not seen | no browser. The wiring uses the page's own `close()` |
| `site-layout` Back link | Not elsewhere | yes | `e2e/site.spec.ts:18-25` and `e2e/ingredient-list.spec.ts:45` now read only `<main>`. The site.spec check asserts the match is non-empty |
| `card-index` Opening and closing | back button closes the card like a click outside | yes | same as "Button inside the dialog" |

### Quality
- `BackButton.svelte`, `back.ts` and the labels follow `design.md`. There are no new dependencies, no image file, no dead code and no changes outside the scope.
- Colours come only from variables.
- The `eslint-disable` comments are justified.
- Tests are named after the scenarios, and the README sections are present and short.

### Blocking findings
None.

### Non-blocking notes
1. The manual scenarios (Look, Back through the site, Opened directly, Without JavaScript, Card from a tab and from the address, Above the dimming, the 360 px overlap) were not seen by anyone, so the human must do the README "Back button" steps. In particular:
   - that the drawn arrow looks right;
   - that the fixed button does not hide the last content at 360 px.
2. `README.md:15` adds the back-button sentence to the same long line as the site-name sentence, and "Every page except the home also has…" now appears twice in a row. The surrounding paragraph is wrapped at about 110 characters. It would read better as its own wrapped sentence.
3. While a card is open on `/schedario`, the DOM holds two "Indietro" links: the layout's, which is inert, and the dialog's. This is accepted in `design.md`.
