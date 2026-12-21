## Iteration 1 — 2026-12-20 — FAIL

### Alignment
- The proposal, design, delta spec and tasks agree with each other.
- The delta spec's two MODIFIED requirements restate the full text of the main `ci-checks` requirements. They add only `content` and the content import, and they duplicate nothing.
- The Environment scenario now includes `content`.
- The ADRs don't contradict anything here.
- `AGENTS.md` is unchanged. Its "CI runs all of them" and "merge when CI is green" statements are still true.

### Checks run
| Command | Result |
|---|---|
| `openspec validate ci-content-check --strict` | valid |
| `npx openspec validate --all --strict` | 24 passed, **1 failed**: `spec/ingredient-page` (WARNING: requirement[11] text over 500 characters). This change doesn't touch it: `git diff <base>...HEAD -- openspec/specs` is empty. |
| `npm run lint` | exit 0 |
| `npm run format:check` | all files formatted |
| `DATABASE_PATH=$TMPDIR/content.db`: `npm run db:migrate`, then `npm run content:import` | both exit 0 ("3 recipes and 16 ingredients") |
| Same commands on a copy of `content/` in `$TMPDIR` with a broken YAML line (`CONTENT_PATH`, `PHOTOS_PATH` and `DATABASE_PATH` pointed at the copy) | import exit 1, "the database was not changed" |

- I deleted all temporary files, and `git status` is clean.
- `data/recipes.db` doesn't exist and the real `content/` is untouched.
- I didn't run `check`, unit tests or e2e. The change touches only YAML and docs, and no scenario needs them.

### Completeness
Tasks: 6/7. Requirements: 1/1 new and 2/2 modified implemented.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence |
|---|---|---|---|
| Content validated | Content job | yes | `.github/workflows/ci.yml:40-56`: the job runs `npm ci`, then `db:migrate`, then `content:import`. `DATABASE_PATH` is `${{ runner.temp }}/content.db` on both steps, and there is no `continue-on-error`. |
| Content validated | Invalid content fails | yes | Run above: exit 1. |
| Content validated | Valid content passes | yes | Run above: exit 0. |
| CI runs on PRs to master | Trigger and permissions | yes | `on` is `pull_request` to `master`. Permissions are `contents: read`, there is a concurrency group with `cancel-in-progress`, and every job has `timeout-minutes` (`content` has 10). No `secrets.` appears. |
| CI runs on PRs to master | Environment | yes | `content` uses setup-node with `node-version-file: .nvmrc`, and `npm ci` is the first command. |
| CI runs on PRs to master | Official actions only | yes | Only `actions/checkout@v7` and `actions/setup-node@v7`. |
| CI documented | README states what CI runs | yes | `docs/conventions.md:20-21` names the content import (`db:migrate` then `content:import` on a temporary database). It still says only `npm audit` warns. |
| CI documented | Manual step for the first PR | yes | `docs/manual-steps.md:121` lists `checks`, `content`, `openspec`, `commitlint` and `audit`. |
| CI documented | AGENTS.md accurate | yes | The file is unchanged. |

No unit test covers these scenarios. The change is YAML and docs only, and the scenarios were checked by reading the file and running the commands.

### Quality
- The job follows `design.md`: a separate job, two steps, a temporary database in `runner.temp`, and no new dependency, action or secret.
- The Generator repeats `env:` on both steps instead of setting it once at job level. The design says `env:` of the job. This is a minor deviation, and it works the same.
- The diff touches nothing outside the scope.

### Blocking findings
1. [behaviour] `openspec/changes/ci-content-check/tasks.md` (task 3.4) — The task is unticked: "Run `npm run lint`, `npm run format:check`, `npx openspec validate --all --strict`". `npx openspec validate --all --strict` exits non-zero because `spec/ingredient-page` has a WARNING (requirement[11] is over 500 characters). The spec isn't part of this change, so the Generator couldn't tick the task honestly. How to reproduce: `npx openspec validate --all --strict`. The expected result is exit 0, which is also what the main `ci-checks` scenario "Validation passes today" states. The same failure would make the CI `openspec` job fail the first PR to `master`. The Orchestrator must decide: fix the `ingredient-page` spec in its own change, or accept this finding as outside this change's scope. The implementation of `ci-content-check` itself is correct.

### Non-blocking notes
- `env: DATABASE_PATH` is repeated on the two steps. Setting it once on the job would match `design.md` and avoid the duplication.

## Iteration 2 — 2026-12-21 — PASS

### Alignment
- The proposal, delta spec, design and tasks agree with each other.
- The delta spec adds "Content validated". It restates "CI runs on PRs to master" and "CI documented" in full, with `content` added to the job list and the content import added to the documentation. No existing requirement is contradicted or duplicated.
- No ADR in `docs/adr/` is affected.
- `AGENTS.md` is unchanged, and its statements on CI are still true.

### Checks run
| Command | Result |
|---|---|
| `npx openspec validate ci-content-check --strict` | valid |
| `npx openspec validate --all --strict` | 25/25 passed |
| `npm run lint` | passes (no output) |
| `npm run format:check` | passes |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | exit 0 |
| `DATABASE_PATH=$TMPDIR/content.db npm run db:migrate`, then `npm run content:import` | `Content imported: 3 recipes and 16 ingredients.`; no `data/` directory created |
| `content:import` on an invalid copy via `CONTENT_PATH` and `PHOTOS_PATH` in `$TMPDIR` (one recipe removed, one replaced with `servings: not-a-number`) | "8 errors: the database was not changed."; exit 1 |
| Parse `.github/workflows/ci.yml` with the `yaml` package | valid; jobs are `checks`, `content`, `openspec`, `commitlint`, `audit` |
| `git status --short` | clean, before and after |

I did not run e2e tests. No scenario of this change needs them, because the change touches only the workflow and the docs.

### Completeness
Tasks: 7/7. Requirements: 3/3 (1 added, 2 modified).

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Content validated | Content job | Yes | `.github/workflows/ci.yml:40-56`: `timeout-minutes: 10`, `npm ci` at line 48, then the `db:migrate` step and the `content:import` step. Each step sets `DATABASE_PATH: ${{ runner.temp }}/content.db`. No `continue-on-error`. |
| Content validated | Invalid content fails | Yes | Run locally on invalid content: exit 1. `scripts/import-content.ts:25` sets `process.exitCode = 1`. |
| Content validated | Valid content passes | Yes | Both commands exit 0 on the current `content/`. |
| CI runs on PRs to master | Trigger and permissions | Yes | `ci.yml:3-12`. Every job has `timeout-minutes`, and no `secrets.` appears. |
| CI runs on PRs to master | Environment | Yes | `ci.yml:44-48`, same pattern as the other jobs: `setup-node` with `.nvmrc`, then `npm ci` first. |
| CI runs on PRs to master | Official actions only | Yes | Only `actions/checkout@v7` and `actions/setup-node@v7`. |
| CI documented | README states what CI runs | Yes | `docs/conventions.md:20-23` names the content import (`db:migrate` then `content:import` on a temporary database). The existing text still covers the other checks and says only `npm audit` warns. |
| CI documented | Manual step for the first PR | Yes | `docs/manual-steps.md:121` lists `checks`, `content`, `openspec`, `commitlint` and `audit`. |
| CI documented | AGENTS.md accurate | Yes | The file is not in the diff. |

The scenarios are checks on the workflow file, the docs and the commands. The project has no automated test for workflow content. The planned scenarios are covered by the local runs above, and the Planner's out-of-scope list rules out adding a unit test.

### Quality
- The change matches `design.md`: a separate job, a temporary database, two steps, and no new dependency, secret or action.
- The `env:` is set on each step instead of at job level. `design.md:4` explains why: the `runner` context is not available at job level.
- The diff stays inside the scope: `ci.yml`, two doc lines, and the change artifacts.
- The main spec `openspec/specs/ci-checks` is unchanged, as expected before the archive.

### Blocking findings
None.

### Non-blocking notes
- The change touches the `docs/conventions.md` "Project checks" paragraph, which reads slightly long with its chain of "plus". It is correct and readable.
- `data:update` still only warns on invalid content, as the proposal states.
