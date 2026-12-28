## Iteration 1 — 2026-12-28 — PASS

### Alignment
- Proposal, delta spec, design and tasks agree with each other.
- The delta changes only "Add a recipe flow": it keeps the existing sentence and three scenarios, and adds the retry sentence and one scenario.
- I found no contradiction or duplication with the main specs. It fits "Retries on GitHub only". The change touches nothing the ADRs decide.

### Checks run
| Command | Result |
|---|---|
| `openspec validate unique-retry-names --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 1354 files, 0 errors, 0 warnings |
| `npm run test:unit` | 87 files, 901 tests passed |
| `npm run test:browser` | **not run**: agents do not run browser tests (`docs/conventions.md`), and only they cover these scenarios |
| `git status --short` | clean |

### Completeness
Tasks: 3/3. Requirements: 1/1.

### Scenarios
Judged by reading the code, not by running it. The test is `tests/e2e/browser/add-recipe.spec.ts`.

| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Add a recipe flow | Recipe with a photo | yes | `add-recipe.spec.ts:40-107` |
| Add a recipe flow | Draft gone after saving | yes | `add-recipe.spec.ts:109-113` |
| Add a recipe flow | No horizontal overflow | yes | `add-recipe.spec.ts:92-95`, run at both widths |
| Add a recipe flow | Retry after the save | yes | `add-recipe.spec.ts:36-38`; see note 1 |

Edge cases checked for the retry:
- **Distinct ids:** `idFromName` (`src/lib/add-content/id.ts:2-8`) keeps digits. Names such as `Radicchio chromium 360 0` and `… 1` therefore get different ids and names across attempts and projects, so `checkAddition` (`src/lib/server/add-content/check.ts:94-97`) does not reject them as duplicates.
- **Recipe address:** the title still starts with "Zuppa", so the `/ricette/zuppa-` assertion at line 98 holds.
- **Sign-in:** each attempt gets a new user and session token (`tests/e2e/support.ts:42-61`).
- **Locators:** leftovers from an earlier attempt do not match the new title or ingredient name.

### Quality
- The code follows `design.md`: `testInfo.retry` is added in the spec file, `unique()` is unchanged, and attempt 0 is included.
- The comment is short and explains why.
- There is no dead code, new dependency or change outside the scope.
- `docs/manual-steps.md` loses only the "Flaky browser test" line, and nothing else links to that step.

### Blocking findings
None.

### Non-blocking notes
1. **"Retry after the save" is never exercised.** It describes the browser test itself, and a normal run makes only attempt 0. Exercising it would need a deliberate failure after the save, so I did not count the missing test as a finding.
2. **Retry and trace scenarios lose their written check.** The removed manual step was the only one in `docs/manual-steps.md` for the flaky-retry behaviour of "Retries on GitHub only" and "Trace of every failed attempt". The proposal says the human does not want it.
