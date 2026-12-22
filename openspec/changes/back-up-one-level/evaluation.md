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
