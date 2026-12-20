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
