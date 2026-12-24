# Evaluation: browser-e2e

## Iteration 1 — 2026-12-24 — FAIL

### Alignment
The change's own artifacts agree with each other. The delta specs miss main-spec scenarios that the change leaves without their manual step (finding 1). I found no conflict with the ADRs.

### Checks run
| Command | Result |
|---|---|
| `openspec validate browser-e2e --strict` | pass |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | pass (0 errors, 0 warnings) |
| `npm run test:unit` | pass (87 files, 898 tests) |
| `npm run test:e2e -- tests/e2e/home.spec.ts tests/e2e/pwa.spec.ts` | pass (12/12) |
| `npm run test:browser -- tests/e2e/browser/menu.spec.ts --list` | lists only that file, 24 tests in the 4 projects; no browser launched |
| Browser tests | not run (design, "Verification of this change"). `.cache/browser-run.log` shows 66 passed, 14 skipped, 0 failed; its time (12:29) fits a run on `ef80f0e` (12:26). Later commits touch only docs, artifacts and `src/project.test.ts` |
| `git status --short` | clean |

### Completeness
Tasks: 13/13. Requirements (added or modified): 20/20 implemented. The two removed requirements no longer hold in the code, as intended.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Browser test run | Four combinations | yes | `playwright.config.ts:40-52`; `src/project.test.ts` and log |
| | One file | yes | `package.json` `test:browser`; checked with `--list`, no automated test of the file argument |
| Production build, synthetic data | Data of the run | yes (by reading) | `playwright.config.ts:56-60`; `src/project.test.ts` checks the strings |
| Ready-made session | No Google | yes | `tests/e2e/browser/fixtures.ts:23-39` |
| Browsers inside the repository | Install location | yes (by reading) | `package.json` `browsers:install`; `.cache/ms-playwright/` holds both; the test checks only the variables |
| | Browsers missing | not exercised | no test (finding 2) |
| Sign-in and menu | Visitor, Open and close, Owner entry, Navigate, Keyboard, Sign out | yes | `menu.spec.ts:15,24,40,48,59,71`; log |
| Add a recipe | Recipe with a photo, Draft gone, No overflow | yes | `add-recipe.spec.ts:35-113`; log |
| Recipe card | Open and close | yes, with a weak assertion (see notes) | `cards.spec.ts:28` |
| | History, No card in history, Direct/unknown, Recipe page | yes | `cards.spec.ts:40,50,62,71` |
| Ingredient card | all 7 | yes | `cards.spec.ts:81-169`; log (1280 px) |
| No room | Narrow screen | yes | `cards.spec.ts:171`; log |
| Manual steps | Covered steps dropped, Clicks not made | yes | `docs/manual-steps.md`; `src/project.test.ts:171` |
| Who runs the tests | Recorded answer | yes | `docs/conventions.md:63-71`; `src/project.test.ts` |
| CI: browsers installed | Install before the tests | yes | `ci.yml:39-45`, `staging.yml:61-67`; `src/ci.test.ts` |
| | Push to develop / PR to master | yes by reading, never run | same workflows; `deploy` has `needs: checks` |
| CI: checks fail the PR, CI documented | all | yes | `src/ci.test.ts`, `docs/conventions.md`, `docs/manual-steps.md` "CI (first PR)" |
| Browsers only on request | Browsers only from their command | yes | `src/project.test.ts` |
| Check commands, E2E setup and coverage | all | yes | checks above; `tsconfig.json:6`; `e2e` project ignores `browser/**` |
| Stub service worker, Installable | manual scenarios | yes | wording only |

### Quality
The code follows `design.md` and the conventions. There are no new dependencies, dead code or out-of-scope changes.

### Blocking findings
1. **[spec]** `openspec/specs/dev-environment/spec.md:70` (scenario at `:76-78`)
   - **What happens:** this requirement is unchanged and says "every scenario that cites a manual step SHALL have a step to cite". The change deletes steps that these scenarios still cite, and no delta spec updates them:
     - `ingredient-card/spec.md:11` (Open from the card index), `:34` (Narrow screen), `:53` (Link to the full page), `:67` (Replace), `:74` (Click and Escape), `:78` (Back with both cards open).
     - `card-index/spec.md:97` (closing order with both cards), `:123` (unknown id).
     - `site-menu/spec.md:111` (mouse open and close).
   - **Expected:** delta specs that modify these scenarios, so they no longer say "manual step" or "(manual)" and rely on `browser-tests`. Other scenarios whose step was only trimmed (for example `card-index/spec.md:93`) should be checked the same way. The alternative is to keep the steps, which contradicts "Manual steps without covered checks".
   - **Reproduce:** `grep -n "manual step" openspec/specs/ingredient-card/spec.md`, then look for those steps in `docs/manual-steps.md`, section "Ingredient card". Replace, Narrow screen and the others are gone.
2. **[behaviour]** `openspec/changes/browser-e2e/specs/browser-tests/spec.md:42-44` ("Browsers missing")
   - **What happens:** no automated test covers this scenario, and the recorded run does not exercise it. "Install location" (`:38-40`) is covered only in part, by a check of the script's variables.
   - **Expected:** every scenario has an automated test. If these two cannot reasonably be automated, the spec should say how they are verified, for example as manual steps.
   - **Reproduce:** search `src/*.test.ts` and `tests/e2e/` for a test that runs `test:browser` with no browser installed; there is none.

### Non-blocking notes
- **Weak assertion, `tests/e2e/browser/cards.spec.ts:33-34`:** `expectCard` runs right after the inside click. If that click wrongly closed the card, `history.back()` and the closing movement are asynchronous, so the assertion could still pass. The next `close()` then finds no card and `expectNoCard` passes too. This is from reading `src/routes/schedario/+page.svelte:84-93`; I did not reproduce it. Waiting on something that would change after a wrong close would make it reliable.
- **Click outside and history:** the dropped text "Back then leaves the card index" also applied to a click outside, but `cards.spec.ts:50` tests it only after Escape.
- **Missing-browser message:** Playwright's own message normally suggests `npx playwright install`, which would download outside `.cache/`. I did not reproduce it here.
- **Unasserted CI detail:** `src/ci.test.ts` does not assert "the only other steps after `npm ci` install the browsers". The workflows do satisfy it.
- **Linux:** the browser tests have only run on macOS. The first CI run is their first run on Linux.

Temporary files: none left

## Iteration 2 — 2026-12-24 — PASS

No blocking findings. I did not run the browser tests, as `design.md` ("Verification of this change") requires. Scenarios that need a browser are judged from `.cache/browser-run.log` and by reading the code. Since `ef80f0e`, the commit that log stands for, only documents, artifacts and `src/project.test.ts` have changed.

### Alignment
- Proposal, design, delta specs and tasks agree with each other and with the ADRs.
- Every modified requirement keeps all the scenarios of its main spec.
- I found no main-spec statement left contradicting the change, and no scenario citing a dropped step without an update.
- The back arrow bug that `design.md` says is in the roadmap is recorded on `session/20261224-0944` (`docs/roadmap.md:30`). This branch does not have that commit yet.

### Checks run
| Command | Result |
|---|---|
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 87 files, 898 tests passed |
| `npx openspec validate browser-e2e --strict` | valid |
| `npm run test:e2e -- tests/e2e/home.spec.ts` | 8 passed |
| `playwright test --list`, browser projects | 80 tests in 3 files |
| `playwright test --list --project=e2e` | no `browser/` file |
| `git status --porcelain` | clean |
| `.cache/browser-run.log` (read, not run) | 66 passed, 14 skipped, 0 failed |

### Completeness
Tasks: 16/16. Requirements added or modified: 32/32 implemented. The removed ones are gone from code and tests.

I could not re-check the browser install and the in-sandbox launch attempt of task 1.2. `.cache/ms-playwright/` exists and the worktree is clean.

### Scenarios
Test files are in `tests/e2e/browser/`.

| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Browser test run | Four combinations | yes | `playwright.config.ts`; `menu.spec.ts:20-21`, `cards.spec.ts:79`; log |
| | One file | yes | `--list` of one file gives that file only |
| Production build, synthetic data | Data of the run | yes | `playwright.config.ts` `webServer.env`; `src/project.test.ts` (reads the config) |
| Ready-made session | No Google | yes | `fixtures.ts:22-37`; log |
| Browsers inside the repository | Install location, Browsers missing | manual | `package.json`; `docs/manual-steps.md:158-159` |
| Sign-in and menu | Visitor | yes | `menu.spec.ts:15` |
| | Open and close; Owner entry | yes | `menu.spec.ts:24`, `:40` |
| | Navigate; Keyboard; Sign out | yes | `menu.spec.ts:48`, `:59`, `:71` |
| Add a recipe | Recipe with a photo; Draft gone; No overflow | yes | `add-recipe.spec.ts:35-106`, `:108-112`, `:91-94` |
| Recipe card | Open and close; History; Closing leaves no card | yes | `cards.spec.ts:28`, `:40`, `:50` |
| | Direct and unknown address; Recipe page | yes | `cards.spec.ts:62`, `:71` |
| Ingredient card, with room | From a recipe card; From a recipe page; Replace | yes | `cards.spec.ts:81`, `:93`, `:106` |
| | Closing order; Back with both | yes | `cards.spec.ts:117`, `:131` |
| | Click and Escape; Full page link | yes | `cards.spec.ts:144`, `:158` |
| No room | Narrow screen | yes | `cards.spec.ts:171` |
| Manual steps | Covered steps dropped; Clicks not made | yes | `docs/manual-steps.md`; `src/project.test.ts` |
| Who runs the tests | Recorded answer | yes | `docs/conventions.md:63-71`; `src/project.test.ts` |
| `ci-checks` | Install before the tests; Project checks; README; first PR; AGENTS.md | yes | `ci.yml`, `staging.yml`; `src/ci.test.ts`, `src/staging.test.ts` |
| | Push to develop and PR | by reading | `deploy` has `needs: checks`; not yet run in CI |
| `project-checks`, `dev-environment` | All modified and added scenarios | yes | `package.json`, `tsconfig.json:6`; `src/project.test.ts`; log |
| `card-index`, `ingredient-card`, `site-menu`, `site-add-wizard`, `pwa-shell` | Re-pointed manual scenarios | yes | Browser tests above plus the remaining manual steps |

### Quality
The code follows `design.md` and the conventions. It adds no dependency, changes nothing outside the scope and has no dead code. Waits are on observable states, with no fixed delays.

### Blocking findings
None.

### Non-blocking notes
1. The browser tests have only run on macOS. The first CI run on `ubuntu-latest` is the first check of WebKit, Chromium and `--with-deps` there.
2. `src/ci.test.ts:53-64` does not assert the clause "the only other steps after `npm ci` install the browsers". The workflows satisfy it in what I read of `staging.yml` and the `ci.yml` diff.
3. `cards.spec.ts:106-114` does not check that the first card shows "Zucca" before it is replaced.
4. `docs/manual-steps.md:34` still says "Escape closes the card", which `cards.spec.ts:28` also checks. The rest of that step, about the menu on the card index, is not covered.

Temporary files: none left
