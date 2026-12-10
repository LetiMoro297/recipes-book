# Evaluation: pr-template-sections

## Iteration 1 — 2026-12-10 — PASS

### Alignment
The proposal, design, delta spec and tasks agree with each other. The delta removes "Pull request template" and adds "Pull request template sections". Design D0 explains why: OpenSpec rejects a MODIFIED requirement that drops a scenario. The "Template documented" requirement in the main spec is left unchanged and still holds. No ADR is affected. Nothing in the delta duplicates or contradicts another main spec.

### Checks run
| Command | Result |
|---|---|
| `openspec validate pr-template-sections --strict` | valid |
| `npm run lint` | exit 0 |
| `npm run format:check` | all files pass Prettier (covers the "Passes the format check" scenario) |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` (5 runs) | 3 runs all passed (308/308). 2 runs had timeouts in `src/githooks.test.ts`, which this change does not touch (see notes). |
| `npx vitest run src/pr-template.test.ts` | 10/10 passed |
| `npx vitest run src/githooks.test.ts` (alone) | 6/6 passed |
| e2e | none relevant (the change touches no app code) |
| `git status --porcelain` | clean |

### Completeness
Tasks: 2/2. Requirements: 1/1 added, 1/1 removed. The "Template documented" requirement still holds.

`.github/pull_request_template.md` and `.claude/` are not changed: `git diff --stat` on both is empty.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Pull request template sections | Header comment | ✅ | `.github/pull_request_template.md:1`; `src/pr-template.test.ts:8-10` (exact `toBe` on the first line) |
| Pull request template sections | Topic sections | ✅ | template lines 3–25, each topic section has a `-` item; `src/pr-template.test.ts:12-17` (`it.each` over the 6 titles, `/^-[ ]?$/m`) |
| Pull request template sections | CI checklist | ✅ | template's last section; `src/pr-template.test.ts:19-21` |
| Pull request template sections | Nothing else | ✅ | `src/pr-template.test.ts:23-34`: no `^# ` heading, and the level-2 headings equal the 7 expected ones in order |
| Pull request template sections | Passes the format check | ✅ | `npm run format:check` passes |
| Template documented | README mention | ✅ | `README.md:40`; `src/pr-template.test.ts:36-41`, unchanged and passing |

### Quality
- The test follows design D2: same file, same `section()` helper, structure only. The "Sessions" test is gone and no test checks for removed content.
- The `section()` helper works for "Tooling & CI": it splits on `^## ` and matches with `startsWith(title + '\n')`, so the `&` causes no problem.
- `it.each` avoids six near-identical tests. The code is idiomatic and matches the file's existing style.
- No dead code, nothing changed outside the scope, no new dependencies.

### Blocking findings
None.

### Non-blocking notes
1. `src/githooks.test.ts`, test "accepts Conventional Commits and git merge messages, and rejects the rest", sometimes fails with `TestTimeoutError: Test timed out in 5000ms` when the whole suite runs in parallel. It passes when run alone. This change does not touch that file, so the flakiness comes from elsewhere. It could make CI fail now and then: worth its own fix (a longer timeout, or running it without parallelism).
2. The "Nothing else" scenario and its test check headings only. Extra plain text outside the sections would not be caught. This matches the requirement's wording ("no title, no other sections") and the previous design, so it is not a defect.
