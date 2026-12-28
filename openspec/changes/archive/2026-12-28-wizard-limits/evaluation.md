# Evaluation: wizard-limits

## Iteration 1 — 2026-12-28 — PASS

### Alignment
Proposal, delta specs, design and tasks agree with each other. The deltas replace the outdated main-spec text (lower bounds only, declared-length upload limit, pressing buttons from the keyboard, "modest" bottom padding). I found no conflict with the ADRs. Two small wording points are in the notes.

### Checks run
| Command | Result |
|---|---|
| `openspec validate wizard-limits --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 905/905 passed |
| `npm run test:e2e -- tests/e2e/add-wizard.spec.ts` | 14/14 passed |
| Browser tests | not run (they can't run in the sandbox); `add-recipe.spec.ts` checked by lint, types and reading |
| `git status --short` | clean |

### Completeness
Tasks: 11/11. Requirements: 12/12. For task 5.1, `docs/manual-steps.md` says nothing about clicking the wizard buttons or the room under the page, so leaving it unchanged is correct.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Back button covers no control | Room under the content | yes | `src/app.css:79` (5.5rem, button needs 4.5rem); `src/app.css.test.ts:52` |
| | Wizard on a narrow phone | yes in code, browser run pending CI | `tests/e2e/browser/add-recipe.spec.ts:6,94` |
| Page fills the viewport | Rule in the shared layout | yes | `src/app.css:75-80`; `src/app.css.test.ts:52` |
| | Short and long pages | manual | not run |
| Add a recipe flow | Recipe with a photo, draft gone, no overflow | yes in code, browser run pending CI | `tests/e2e/browser/add-recipe.spec.ts` |
| Answers and light checks | Upper limits | yes | `src/lib/add-content/fields.ts:103-125,239`; `fields.test.ts:180` |
| | Same verdict as the import | yes | `fields.test.ts:193` |
| | Numbers, required and optional | yes | unchanged; unit tests pass |
| Recipe file, optional fields | ranges; existing scenarios | yes | `src/lib/server/content/validate.ts:209-211`; `validate.test.ts`, unit suite |
| Type and range checks | Ranges and types, upper limits, at the limits | yes | `validate.ts:209-211`; `validate.test.ts:283,293-302` |
| Limits of the recipe numbers | Hints | yes | `fields.ts:103-125`; `screens.test.ts:78` |
| | Save over the limits | yes | `save.test.ts`, "refuses %s: %d, writing nothing" |
| | Stored answer over the limits | yes | `draft-store.ts:86`; `draft-store.test.ts:45` |
| A wrong answer is shown | Next refused, error shown | yes | `wizard.test.ts:67`; `screens.test.ts:116` |
| | Typing | manual | not run |
| Save action | saved, refused, unknown place | yes | `+page.server.ts:27-40`; `save.test.ts`, e2e `add-wizard` |
| Limits of an upload | Number of photos, server | yes | `tests/e2e/add-wizard.spec.ts:217-252` |
| | Body at the limit, body cut after the limit | yes | `src/lib/server/read-body.ts:6-18`; `save.test.ts`, "answers a body %s" |
| Photos prepared in the browser | File over the upload limit | yes | `shrink.test.ts:48` |
| | Size, heavy photo | yes | unchanged; unit tests pass |
| | Real browsers | manual | not run |

### Quality
The code follows `design.md`: the maxima are defined once in `src/lib/recipe-limits.ts`, the body reader is a small server function, and the servings control is untouched. There are no new dependencies, dead code or changes outside the scope.

### Blocking findings
None.

### Non-blocking notes
1. **Card dialog on `/schedario`:** `src/routes/schedario/+page.svelte:160` draws a faded back button over the open card, which the new padding on `main.page` does not affect. From the CSS, a tall card on a phone can have its bottom-right corner under it, even scrolled to the end. The recipe link is left-aligned, so no control should be blocked, but the text of "Back button covers no control" ("no content of the page SHALL be under the button") is stricter than that. Consider excluding the card dialog in the spec. I did not check this in a browser.
2. **Overlapping scenarios:** the unchanged "Save not answered › Body that fails" says a failing body answers 400. The new "Body cut after the limit" says 413. The code and tests treat the second as the more specific case; the first could say "within the limit".
3. **Strength of the click test:** Playwright can retry a covered click at other scroll positions. So the browser test alone would not prove there is room at the end of the page; `src/app.css.test.ts` is what guards that.

