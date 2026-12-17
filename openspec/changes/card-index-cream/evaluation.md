# Evaluation: card-index-cream

## Iteration 1 — 2026-12-17 — FAIL

### Alignment
- Proposal, design and tasks agree with each other. They all use `#efe4cf` and change only the definition of `--box-cream`.
- The delta spec contradicts the main spec in one place (blocking finding 1).
- `openspec validate card-index-cream --strict` passes, but it doesn't catch the problem in finding 1.

### Checks run
| Command | Result |
|---|---|
| `openspec validate card-index-cream --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | pass (0 errors, 0 warnings) |
| `npm run test:unit` | pass (40 files, 406 tests) |
| `npm run build` | pass |
| `grep -rIn -i d3c6ae src README.md docs` | nothing left in `src`, `README.md` or `docs`. The only other hits are the main spec, which is expected until archive, and the archived `card-index-wood` change. |
| Production server on `/schedario` | HTTP 200. The built CSS `build/client/_app/immutable/assets/0.D97pcTmQ.css` contains `efe4cf`. |
| Visual check in Playwright | **not run**: the Chromium binary is missing in this environment (`browserType.launch: Executable doesn't exist`). |

I ran no e2e files, because no e2e test reads colours. `git status` is clean.

### Completeness
Tasks: 5/6. Requirements: 1/1 (the change only modifies "Card index appearance").

Task 2.3 is not done: it is unticked and no evidence of it exists. It is the manual look at the home zoom and `/schedario` at 1280 px and 360 px.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Card index appearance | Box colours defined once | Yes | `src/app.css:8-9` defines `--box-wood: #775438` and `--box-cream: #efe4cf`. The test `src/app.css.test.ts:117-119` checks both values, and the following lines of that test check the rules of the box (`.box`, `.top-view`). |
| Card index appearance | Text readable on the inside | Yes | `src/app.css.test.ts:119` (`contrast(...) >= 4.5`) passes. |
| Card index appearance | Box and scroll (manual) | Not verified | The manual step needs a browser. The value is applied in the built CSS. |
| Card index appearance | Phone (manual) | Not applicable here | The delta spec should not contain this scenario (finding 1). It belongs to "Card animation". |

### Quality
- The code diff is minimal: one value and one comment in `src/app.css`, and one expected value in `src/app.css.test.ts`.
- The comment follows the wording in task 1.2.
- There is no dead code, no new dependency and nothing outside the scope.
- `--box-wood` and every other line are untouched.

### Blocking findings
1. [spec] `openspec/changes/card-index-cream/specs/card-index/spec.md:19-21`
   - **What happens:** the MODIFIED requirement "Card index appearance" ends with a fourth scenario, "Phone (manual)". The main spec `openspec/specs/card-index/spec.md:205-218` has only three scenarios under that requirement: "Box colours defined once", "Text readable on the inside" and "Box and scroll (manual)".
   - **Where it comes from:** the "Phone (manual)" scenario exists only at `openspec/specs/card-index/spec.md:201`, under "Card animation". It looks like a copy-paste slip.
   - **Consequence:** on sync or archive it adds a foreign scenario to the appearance requirement. The capability would then have two scenarios with the same name. It also contradicts the proposal, which says only the colour value and the colour origin change.
   - **Expected:** the delta lists only the three scenarios of the requirement.
   - **To reproduce:** `diff` the scenario headings of the requirement in the delta against `openspec/specs/card-index/spec.md:205-218`.

2. [behaviour] `openspec/changes/card-index-cream/tasks.md:11` — task 2.3 (build, start, look at the home zoom and `/schedario` at 1280 px and 360 px) is unticked and no result is recorded. I could not do the look either, because there is no browser in this environment.
   - **Expected:** the step is done and ticked, or the Orchestrator takes it over explicitly and the human makes the look.
   - **To reproduce:** `openspec instructions apply --change card-index-cream --json` reports 5 of 6 tasks complete.

### Non-blocking notes
- The delta's "Box and scroll (manual)" text is consistent with the planned README steps. `README.md` has no change, as the proposal states ("plain cream inside", no value).
- The delta says the cream is "chosen by the human". The comment in `src/app.css` says so too, so they are consistent.
- The risk the design names, that the lighter inside reads less like an object, can only be judged by eye. The built CSS shows the frame `#775438` unchanged, so the edge is kept.
