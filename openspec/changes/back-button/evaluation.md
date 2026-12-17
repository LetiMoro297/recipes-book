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
