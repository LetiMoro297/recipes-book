## Iteration 1 — 2026-12-22 — FAIL

The code does what the delta specs ask, and all checks pass. The one blocking finding is a gap in the delta specs.

### Alignment
- `proposal.md`, `design.md`, `tasks.md` and the delta specs agree with each other and do not conflict with the ADRs.
- The delta removes "Back button closes the open card", but a main requirement it does not modify still refers to it (finding 1).

### Checks run
| Command | Result |
|---|---|
| `openspec validate back-up-one-level --strict` | valid |
| `npm run lint` | no errors reported |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 71 files, 830 tests passed |
| `npm run test:e2e -- back-button.spec recipe-page.spec ingredient-page.spec site.spec` | 44 passed |
| `git status --short` | clean |

### Completeness
Tasks: 8/8. Requirements: 12/12 added or modified requirements implemented. The removed behaviour (`back.ts`, `BackLink.svelte`, `cardLinkLabel`) is gone from the code.

### Scenarios
"Manual" means the step is in `docs/manual-steps.md` and the code supports it. I did not run any of them in a browser.

| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Back button is a link | Browser Back after the button | manual | `src/lib/BackButton.svelte:9` |
| Back button is a link | Without JavaScript | manual | `href` is server-rendered: `e2e/back-button.spec.ts:42` |
| Parent page | Parent of each address | yes | `src/lib/urls.ts` `parentPath`, `src/lib/urls.test.ts:18` |
| Parent page | Not through history | manual | plain link |
| Parent page | Draft kept | manual | plain link; draft storage unchanged |
| Faded with open card | Pressed with a card open | manual | `src/routes/schedario/+page.svelte:127,132` |
| Button on pages | Present on every page but the home | yes | `src/routes/+layout.svelte`, `e2e/back-button.spec.ts:34,42` |
| Button inside the dialog | Button inside the dialog | yes | `schedario/+page.svelte:132`, `schedario/page.test.ts:149`, `BackButton.test.ts` |
| Button inside the dialog | Above the dimming | manual | `BackButton.svelte` `a:not([href])` |
| Card closing by Back | Back buttons close the card | manual | `schedario/+page.svelte:119-133` |
| Card at rest on arrival | When the card moves / Arrival with a card open | yes / manual | movement code unchanged; unit tests pass |
| Page order (recipe, ingredient) | Full recipe / Full ingredient | yes | the two page specs, "the parts come in order" |
| Back keeps the answers | Both scenarios | yes / manual | behaviour unchanged; unit tests pass |
| Entry screens | Five unit scenarios / Clicking through | yes / manual | behaviour unchanged; unit tests pass |
| No back links | No link in the content | yes | `e2e/site.spec.ts:30` |

### Quality
The code follows `design.md`: a plain link, one pure function for the parent, `/` on errors, and no new dependency. There are no changes outside the scope.

### Blocking findings
1. **[spec]** `openspec/specs/back-button/spec.md:25`
   - **What happens:** the scenario "One definition" of "Back button defined once" says "the card index (see "Back button closes the open card")". The delta `specs/back-button/spec.md` removes that requirement and does not modify "Back button defined once". After archiving, the main spec will point to a requirement that does not exist.
   - **Expected:** the delta also lists "Back button defined once" under MODIFIED, pointing to "Back button inside the card dialog" instead.
   - **How to reproduce:** `grep -n "closes the open card" openspec/specs/back-button/spec.md` returns lines 25 and 81. Only the requirement at line 81 is removed by the delta.

### Non-blocking notes
- **Screen readers and the faded arrow:** an `<a>` without `href` has no link role, and ARIA does not allow a name on such a generic element. "Indietro" and `aria-disabled` may therefore not be announced. The code matches the spec ("it is not a link"). If the faded arrow should be announced, `role="link"` on that form is the usual disabled-link pattern, and the spec would need to say so.
- **Formatting of `src/lib/urls.ts`:** there is no blank line between `parentPath` and `addFlowPath`.
- **E2e header check:** `e2e/back-button.spec.ts:34` no longer asserts directly that the button is outside `<header>`, although the test title still says so. It still follows from there being exactly one button, placed after `</main>`.

Temporary files: none left

## Iteration 2 — 2026-12-22 — PASS

No blocking findings. I did not run the manual scenarios, because they need a browser.

### Alignment
- Proposal, delta specs, design and tasks agree with each other. No ADR is contradicted.
- Every main-spec requirement that mentions the back links or the old arrow behaviour is modified or removed by a delta.
- The "Purpose" line of `openspec/specs/back-button/spec.md` was edited directly, as task 3.3 requires.

### Checks run
| Command | Result |
|---|---|
| `openspec validate back-up-one-level --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 830/830 pass |
| `npm run test:e2e -- back-button site recipe-page ingredient-page card-index add-wizard site-menu` | 67/67 pass |
| `git status --short` (after the checks) | clean |

### Completeness
Tasks: 8/8. Requirements: 13/13 added or modified are implemented, and the 8 removed ones are gone, along with their code and tests.

### Scenarios
"Manual" means the code satisfies the scenario on reading and a step exists in `docs/manual-steps.md`, but the step was not run.

| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Back button is a link | Browser Back after the button | yes, by reading | `BackButton.svelte:9`; manual, `manual-steps.md:70` |
| Back button is a link | Without JavaScript | yes, by reading | SSR `href`, `+layout.svelte:24`; manual, `:70` |
| Parent page | Parent of each address | yes | `urls.ts:28`; `urls.test.ts:480` |
| Parent page | Not through history | yes, by reading | `urls.ts:28`; manual, `:70` |
| Parent page | Draft kept | yes, by reading | plain link to `/aggiungi`; manual, `:71` |
| Faded with an open card | Pressed with a card open | yes, by reading | `schedario/+page.svelte:127-132`; manual, `:72` |
| Defined once | One definition | yes | `labels.ts:13`, `+layout.svelte:24`, `schedario/+page.svelte:132`; checked by search, no automated test |
| On pages | Present on every page but the home | yes | `e2e/back-button.spec.ts`, 8 addresses including both error cases |
| Inside the card dialog | Button inside the dialog | yes | `BackButton.test.ts`, `schedario/page.test.ts:149` |
| Inside the card dialog | Above the dimming | yes, by reading | `BackButton.svelte:41-45`; manual, `:72` |
| Card closing by Back | Back buttons close the card | yes, by reading | `href`-less button, so the click does not reach the dialog handler; manual |
| Card at rest on arrival | When the card moves / Arrival with a card open | yes / by reading | `card-motion.test.ts:26-29`; manual |
| Page order (recipe, ingredient) | Full recipe / Full ingredient | yes | unit and e2e order tests |
| Back keeps the answers, Entry screens | unit scenarios | yes | existing `src/lib/add-content/` and page tests pass |
| Back keeps the answers, Entry screens | Back and forward / Clicking through | yes, by reading | browser history unchanged; manual |
| No back links | No link in the content | yes | `e2e/site.spec.ts:30` |

### Quality
The code follows `design.md`: a plain link, one pure `parentPath` function, and the faded form of the same component. `back.ts`, `BackLink.svelte` and `cardLinkLabel` are removed with no leftover references in code. There is no new dependency and nothing outside the scope. README and manual steps are updated.

### Blocking findings
None.

### Non-blocking notes
1. `src/lib/BackButton.svelte:9`: without `href`, the `<a>` has the generic role, where ARIA does not allow `aria-label`. A screen reader may therefore not announce "Indietro" or the disabled state. The code matches the spec. Changing it, for example with `role="link"`, would also mean revisiting the spec's "it is not a link".
2. `src/lib/urls.ts:35-36`: there is no blank line after `parentPath`, so it sits between `addPath` and the `addFlowPath` helpers that use it.
3. The "One definition" scenario has no automated test. The behaviour is unchanged by this change.

Temporary files: none left
