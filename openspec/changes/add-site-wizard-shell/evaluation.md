## Iteration 1 — 2026-12-21 — FAIL

### Alignment
- The proposal, the three delta specs (`site-add-wizard`, `site-menu`, `site-urls`), the design and the tasks agree with each other. The delta specs don't duplicate or contradict the main specs.
- `design.md` records the `ORIGIN` change to `npm start` and the move of the e2e server URL to `localhost`.

### Checks run
| Command | Result |
|---|---|
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | pass, 0 errors, 0 warnings |
| `npm run test:unit` | pass, 63 files, 646 tests |
| `npx openspec validate add-site-wizard-shell --strict` | valid |
| `npm run test:e2e -- e2e/add-wizard.spec.ts e2e/site-menu.spec.ts` | pass, 9/9 |
| `npm run test:e2e` (full suite, since `e2e/support.ts` changed) | pass, 98/98 |
| `git status` after all runs | clean |

### Completeness
Tasks: 15/15. Requirements: all implemented, but the ingredient-save flow has a defect in the browser (finding 1).

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Choice page | Page over HTTP | yes | `src/routes/aggiungi/+page.svelte`, `page.test.ts`, e2e |
| Choice page | Menu entry (manual) | yes | `src/lib/site-menu.ts`, e2e menu |
| Write pages always available | No guard | yes | e2e "answers any host and forwarded address" |
| Flow of screens | all 3 scenarios | yes | `flow.ts:25`, `flow.test.ts` |
| Navigation through the flow | all 3 scenarios | yes | `flow.ts:33-59`, `flow.test.ts` |
| Screen types extend the flow | Every type has a component | yes | `screens.ts:24`, `Record<Screen['type'], …>` |
| Routes of the flow | Redirect and screens, options from the database | yes | `[step]/+page.server.ts:16`, e2e |
| One question per screen | text, optional, manual look | yes | `FieldScreen.svelte`, `screens.test.ts` |
| Inputs by kind | all 4 scenarios | yes | `FieldScreen.svelte:71-123`, `ChoicesInput.svelte` |
| Answers read with the core's rules | both scenarios | yes | `wizard.ts:23`, `wizard.test.ts` |
| A wrong answer blocks next | all 3 scenarios | yes | `wizard.ts:46`, `FieldScreen.svelte:124` |
| Optional answers can be skipped | Skip | yes | `wizard.ts:56` |
| Back keeps the answers | both scenarios | yes | `wizard.ts:54-56` |
| Progress | Counts | yes | `wizard.ts:78` |
| Draft in the browser | round trip, nothing sent, reload (manual) | yes (manual part not run) | `draft-store.ts`, `wizard-state.svelte.ts` |
| A stored draft is not trusted | Damaged slot | yes | `draft-store.ts:26-46` |
| Resume or restart | logic, out of order (manual) | yes (manual part not run) | `draft-store.ts:69`, `+layout.svelte:30` |
| Summary screen | Rows, recipe without save | yes | `wizard.ts:68`, `SummaryScreen.svelte:37` |
| Ingredient save | all 4 scenarios | yes | `+page.server.ts:23-40`, `save.test.ts`, e2e |
| Errors link to the screen | Error with a link | yes | `SummaryScreen.svelte:43-55` |
| Errors link to the screen | Draft kept on failure (manual) | **no** | see finding 1 |
| One write seam | No file writes | yes | grep test in `save.test.ts` |
| Texts defined once | One definition | yes | `labels.ts`; no Italian text found in the components |
| `site-menu` and `site-urls` deltas | all | yes | `site-menu.ts`, `urls.ts`, `params.ts`, tests |

### Quality
- The code follows `design.md` and the conventions. Types are strict. I found no new runtime dependencies, no dead code and no writes outside the core's `save`.
- The one defect is the success path of the save, below.

### Blocking findings
1. [behaviour] `src/routes/aggiungi/[kind=addKind]/+layout.svelte:30-37` together with `src/lib/add-content/SummaryScreen.svelte:62` and `wizard-state.svelte.ts:33-36` — after a successful ingredient save the browser can end up on the first screen of an empty draft instead of the new ingredient's page.
   - **What happens:** the `use:enhance` callback calls `onsaved()`, which runs `wizard.discard()` and sets `draft = {}`. The layout `$effect` depends on that draft. With an empty draft, `riepilogo` is no longer reachable, so `redirectTarget` returns `/aggiungi/ingrediente/name`. The effect then calls `goto(target, { replaceState: true })`.
   - **Why it wins:** `update()` is called right after `onsaved()` and starts the redirect navigation to `/ingredienti/<id>` first. The effect's `goto` runs in the next microtask and starts a newer navigation. In SvelteKit's client, `navigate` sets `navigation_token` at its start (`client.js:1955`). The older navigation aborts at `client.js:2025` ("abort if user navigated during update").
   - **Expected:** the spec scenario "Draft kept on failure (manual)" says that after a name that does not exist is saved, "the page shows the ingredient". The design says the draft is discarded "after the server answered with a redirect".
   - **How to reproduce:** in a browser, complete the 8 ingredient questions, press "Salva l'ingrediente" with a new name, and watch where the page lands. The rest of the code supports this reading, and no browser is installed here (no Playwright cache), so I did not run it. The unit and e2e tests can't see it: they never run client navigation.
   - **Fix direction:** the layout's guard shouldn't fire on a discard. For example, skip the redirect while a save is succeeding, or clear the draft after the navigation has finished (`afterNavigate`/`beforeNavigate`).
   - **Test needed:** add a unit test of the logic you choose. The manual step in `docs/manual-steps.md:39` already covers the scenario.

### Non-blocking notes
- `src/lib/add-content/draft-store.ts:53` has the comment `// simplification: …`, which reads oddly. A plain comment such as "nothing persists; the wizard keeps working in memory" would be clearer.
- `e2e/support.ts` now serves on `localhost` instead of `127.0.0.1` so the origin check passes. The full e2e suite passes with it.
- The manual scenarios (typing, Back and forward, reload, closed tab, 360/1280 px look, "Riprendi" and "Ricomincia") need a browser and were not run. They are covered by the manual steps in `docs/manual-steps.md`.

Temporary files: none left
