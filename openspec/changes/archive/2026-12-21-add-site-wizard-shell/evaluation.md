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

## Iteration 2 — 2026-12-21 — PASS

### Alignment
The proposal, design, tasks and the three delta specs agree with each other. `site-menu` and `site-urls` modify or add requirements without contradicting the main specs. The `package.json` `ORIGIN` change and the `e2e/support.ts` switch to `localhost` are in `design.md` ("Decisions to know") and in the README variable table. No ADR is contradicted.

### Checks run
| Command | Result |
|---|---|
| `npx openspec validate add-site-wizard-shell --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings (1101 files) |
| `npm run test:unit` | 63 files, 647 tests passed |
| `npm run test:e2e -- e2e/add-wizard.spec.ts e2e/site-menu.spec.ts` | 9 of 9 passed |
| `git status --short` | clean |

### Completeness
Tasks: 15/15 ticked and confirmed in code, tests and docs. Requirements: 20/20 implemented, covering the `site-add-wizard` requirements, the `site-menu` requirements the change modifies and `site-urls` "Paths of adding content".

### Scenarios
Every non-manual scenario has code and a test. The manual ones are in `docs/manual-steps.md`, section "Aggiungi".

| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Choice page | Page over HTTP | yes | `src/routes/aggiungi/+page.svelte`; `e2e/add-wizard.spec.ts:33` |
| Write pages always available | No guard | yes | no address or credential check in the routes; `e2e/add-wizard.spec.ts:83` |
| Flow of screens | Ingredient flow, recipe flow, same questions | yes | `flow.ts:25`; `flow.test.ts` |
| Navigation through the flow | Next/previous, reachable/first open, value outside the choices | yes | `flow.ts:33-59`; `flow.test.ts` |
| Screen types extend the flow | Every type has a component | yes | `screens.ts`; `screens.test.ts` |
| Routes of the flow | Redirect and screens, options from the database | yes | `[step]/+page.server.ts:16`; `e2e/add-wizard.spec.ts:49,64`; `save.test.ts:98` |
| One question per screen | Text screen, optional screen | yes | `FieldScreen.svelte`; `screens.test.ts` |
| Inputs by kind | Choice, several choices, numbers, no options | yes | `FieldScreen.svelte:71-123`, `ChoicesInput.svelte`; `screens.test.ts` |
| Answers read with the core's rules | Typed values, choice outside the options | yes | `wizard.ts:23`; `wizard.test.ts` |
| A wrong answer is shown and blocks next | Next refused, error shown | yes | `wizard.ts:46`, `FieldScreen.svelte:124`; `wizard.test.ts`, `screens.test.ts` |
| Optional answers can be skipped | Skip | yes | `wizard.ts:37-56`; `wizard.test.ts` |
| Back keeps the answers | Valid and wrong answer | yes | `wizard.ts:54-56`; `wizard.test.ts` |
| Progress | Counts | yes | `wizard.ts:78`; `wizard.test.ts` |
| Draft in the browser | Store round trip | yes | `draft-store.ts`; `draft-store.test.ts` |
| A stored draft is not trusted | Damaged slot | yes | `draft-store.ts:26-46`; `draft-store.test.ts` |
| Resume or restart | Resume target | yes | `draft-store.ts:69`, `aggiungi/+page.svelte`; `draft-store.test.ts`, `wizard-state.test.ts` |
| Summary screen | Rows, recipe has no save | yes | `SummaryScreen.svelte`; `wizard.test.ts`, `screens.test.ts`, `e2e/add-wizard.spec.ts:77` |
| Ingredient save | Saved, same id, draft not valid, wrong place | yes | `[step]/+page.server.ts:21-40`, `submit.ts`; `save.test.ts`, `submit.test.ts`, `e2e/add-wizard.spec.ts:92` |
| Errors link to the screen | Error with a link | yes | `SummaryScreen.svelte:43-56`; `screens.test.ts` |
| One write seam | No file writes | yes | `save.test.ts:113` |
| Texts defined once | One definition | yes | a grep finds the flow texts only in `labels.ts` and in tests |
| `site-menu` and `site-urls` | Current entry, drawer content, paths, matcher | yes | `site-menu.ts`, `urls.ts`, `params.ts`; `site-menu.test.ts`, `urls.test.ts`, `e2e/site-menu.spec.ts` |

### Quality
- The code follows `design.md`: browser-safe pure modules, one component per screen type through a typed map, and a single save action.
- The server never trusts the form: `Object.hasOwn`, catalogue keys only, and `checkAnswer` on every value with the options of the database.
- There are no new runtime dependencies, no dead code and no changes outside the scope.
- The save redirect fix from the previous round holds: `WizardState.saved` stops the screen guard from redirecting after `discard()`.

### Blocking findings
None.

### Non-blocking notes
- "Nothing sent before the end" has no automated test; it holds by reading the routes and components, which fetch nothing.
- The "Browser" behaviours (restore after reload, error while typing, focus, look at 360 and 1280 px) are covered only by the manual steps, as the proposal says.

Temporary files: none left

## Iteration 3 — 2026-12-21 — FAIL

I am not re-running the probe: you say it needs the human's approval and I do not have it. I already have the evidence from the run made before your first message. Merge `4c8c127` stays correct (see below), but I count the `ORIGIN` defence as a blocking finding.

### Alignment
`design.md` ("Decisions to know", last point) says the origin check stays on and that "the site is opened at `localhost`, as the README and `npm run site` do". The README and `docs/content.md` describe the ingredient save as working. `scripts/site.ts` does not meet that premise (see the finding). The other artifacts agree with each other and with the main specs.

### Merge `4c8c127`
- **Change parent against the merge** (`3f6f353`..`4c8c127`): only the 19 session changes remain.
- **Session parent against the merge** (`a060f3a`..`4c8c127`): only the change's files remain. Nothing is missing.
- **Conflict in `docs/content.md`**: resolved by keeping both sides. The sentence on the `content:add` terminal and the "Site wizard" point are both present.
- **`README.md`, `docs/manual-steps.md`, `package.json`**: keep the session's edit and the change's edit.
- **Foreign content**: the merge has nothing beyond what was needed to resolve the conflict.

### Checks run
| Command | Result |
|---|---|
| `npm run lint` | passes |
| `npm run format:check` | passes |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 65 files, 684 tests passed |
| `npm run test:e2e -- e2e/add-wizard.spec.ts e2e/site-menu.spec.ts` | 9 passed |
| `openspec validate add-site-wizard-shell --strict` | valid |
| `openspec validate --all --strict` | 28 passed, 0 failed |

### Completeness
Tasks: 15/15 checked. Requirements: implemented, but the ingredient save does not work on the path the human uses to open the site (see the finding).

### Scenarios
The scenarios of `site-add-wizard`, `site-menu` and `site-urls` are satisfied and have a test. The "Saved" scenario of the "Ingredient save" requirement passes in the e2e tests, which start the site with `npm start` (`ORIGIN` set). It does not pass with `npm run site`.

### Quality
The code follows `design.md` and the conventions. There are no Italian texts in the components, and no `node:fs` under `src/routes/aggiungi/` and `src/lib/add-content/`.

### Blocking findings
1. **[behaviour]** `scripts/site.ts:25-28` — The script starts `node build` with `env: { ...process.env, HOST: host }` and without `ORIGIN`. The default `ORIGIN=http://localhost:<PORT>` is only in the `start` script of `package.json`, which `npm run site` does not run. Without `ORIGIN`, SvelteKit refuses every form POST over http. So the ingredient save does not work on the `npm run site` path, the one the README says to open the site with and the one the human uses. I expected it to work as `design.md`, the README and `docs/content.md` describe.
   - **How to reproduce:** `npm run build`, then `HOST=127.0.0.1 PORT=<p> node build` with `DATABASE_PATH`, `CONTENT_PATH`, `PHOTOS_PATH` and `PHOTOS_INBOX_PATH` in `$TMPDIR`. Then a POST with `Origin: http://localhost:<p>` to `/aggiungi/ingrediente/riepilogo?/save`, with the `draft` field.
   - **Evidence:** I ran it once, before your first message. Response: HTTP 403 "Cross-site POST form submissions are forbidden".
   - **What I did not verify:** with `ORIGIN` set, my second probe gave 400. The database was empty, so `category: verdura` did not exist. So I did not confirm the 303 by hand. That path is covered by the e2e tests, which pass.
   - **Possible fix:** pass `ORIGIN` (same default as `npm start`) in the `env` of `scripts/site.ts`. Then also update the README, where it says `npm run site` uses "same `HOST` and `PORT` as `npm start`". I would add a test on `scripts/site.ts` or on `site-command.ts` (`site-command.test.ts`, if it exists).

### Non-blocking notes
1. The server accepts duplicates in `months` or `origin` (`['IT','IT']`). This comes from the core's `checkAnswer`, outside this change.
2. For a `choice` field with options, a non-string value such as `{}` gives the message `"[object Object]" non è tra le scelte possibili.`. It is cosmetic and concerns only a hand-built request.

### Cleanup
I did not start other servers or create other files after your last message. Earlier I had started `node build` twice on different ports. I stopped the first with `pkill -f "node build"`, which does not select by PID and may have touched other `node build` servers on the machine. I stopped the second with `kill $(lsof -ti :3918)`. All my files in `$TMPDIR` are deleted: `probe-site`, `probe.ts` and `checks.txt`. `git status` is clean. Only the `playwright-*` folders and the tools' caches remain, created by the e2e run.

Temporary files: none left (only the `playwright-*` folders and the tools' caches remain in `$TMPDIR`, created by the e2e run)

## Iteration 4 — 2026-12-21 — PASS

### Alignment
The proposal, delta specs (`site-add-wizard`, `site-menu`, `site-urls`), design and tasks agree with each other. The change adds no duplicate requirements. The `site-menu` modifications keep the existing requirements and add the third entry "Aggiungi". The `ORIGIN` decision in `design.md` matches `package.json`, `scripts/site.ts`, `siteOrigin` and the README table. `e2e/support.ts` now uses `localhost` so the origin check passes. No ADR is contradicted.

### Checks run
| Command | Result |
|---|---|
| `npx openspec validate add-site-wizard-shell --strict` | valid |
| `npm run lint` | 0 errors, 0 warnings |
| `npm run format:check` | all files formatted |
| `npm run check` | 0 errors, 0 warnings (1106 files) |
| `npm run test:unit` | 65 files, 685 tests passed |
| `npm run test:e2e -- e2e/add-wizard.spec.ts e2e/site-menu.spec.ts` | 9 passed |
| `git status` | clean |

### Completeness
Tasks: 15/15. Requirements: 20/20 (the 20 requirements of `site-add-wizard`, plus the modified `site-menu` ones and the added `site-urls` one).

### Scenarios
| Requirement | Scenario | Satisfied | Evidence |
|---|---|---|---|
| Choice page, No guard | page over HTTP, any Host/forwarded header | Yes | `src/routes/aggiungi/+page.svelte`; e2e `add-wizard.spec.ts` (choice page, "answers any host") |
| Flow, Navigation | ingredient and recipe flows, same catalogue entries, next/previous, reachable/firstOpen, out-of-choices value | Yes | `flow.ts:20-59`; `flow.test.ts` |
| Screen types extend | map keys equal types | Yes | `screens.ts:24` (`Record<Screen['type'], …>`); `screens.test.ts` |
| Routes | 307, 200, 404, options from the database | Yes | e2e redirect, 404 and options tests; `+layout.server.ts` |
| One question per screen, Inputs by kind | text, optional Salta/Avanti, choice, ordered choices, numbers, no options | Yes | `FieldScreen.svelte`, `ChoicesInput.svelte`; `page.test.ts`, `screens.test.ts` |
| Answers, Wrong answer, Skip, Back, Progress | typed values, errors, submit next/back, counts 1/8, 8/8, 11/11 | Yes | `wizard.ts:23-81`; `wizard.test.ts` |
| Draft in the browser, Stored draft not trusted, Resume | round trip, damaged slots, resume target | Yes | `draft-store.ts`; `draft-store.test.ts`, `wizard-state.test.ts` |
| Summary | rows, recipe summary without a save form | Yes | `SummaryScreen.svelte`; e2e "no save form in the recipe summary" |
| Ingredient save | saved (303, file on disk, page 200), same id refused, invalid draft 400, wrong place 404 | Yes | `[step]/+page.server.ts:21-41`, `submit.ts`; `save.test.ts`, e2e save test |
| Errors link to the screen | "Correggi" link only where the field has a screen | Yes | `SummaryScreen.svelte:43-56` |
| One write seam | no `node:fs` in the source | Yes | no `node:fs` import in the route or flow source; the only matches are in `save.test.ts` and `fields.test.ts`, and `save.test.ts` checks the source files |
| Texts defined once | texts in `labels.ts` only | Yes | `labels.ts:72-98`; the components import them |
| Menu and URLs | third entry, current entry on `/aggiungi` only, paths and matcher | Yes | `site-menu.ts`, `urls.ts`, `params.ts`; `site-menu.test.ts`, `urls.test.ts`, e2e `site-menu.spec.ts` |
| Manual scenarios | — | Not run | The sandbox has no browser. Each is listed in `docs/manual-steps.md` ("Aggiungi"), as the design says. |

### Quality
- The code follows `design.md`: the pure `flow`, `wizard` and `draft-store` modules, the component map, and the browser draft kept out of the routes.
- The server revalidates the draft and writes only through `save`. There is no new dependency and no dead code.
- Docs (README, `docs/content.md`, `docs/manual-steps.md`) are updated and consistent.

### Blocking findings
None.

### Non-blocking notes
1. `src/lib/server/add-content/submit.ts:26,36` — the two Italian messages "La bozza inviata non è valida." and "Questa risposta non è del tipo giusto." are literals in the server module, not in `labels.ts`. The spec's "Texts defined once" list does not name them, so this is only a tidiness point.
2. The server action does not trim string values (`submit.ts:35`). `checkAnswer` accepts `"  Zenzero "`, because the wizard trims in `parseAnswer` and the server does not. Only a hand-built request can send such a value. An all-blank name gives an empty id, which `check.ts:56` refuses.

Temporary files: none left
