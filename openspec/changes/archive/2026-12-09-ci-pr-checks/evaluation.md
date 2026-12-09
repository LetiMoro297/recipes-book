## Iteration 1 — 2026-12-09 — PASS

### Alignment
- The proposal, the three delta specs (`ci-checks`, `dev-environment`, `git-hooks`), `design.md` and `tasks.md` agree with each other.
- The new requirements don't duplicate or contradict an existing main spec. `dev-environment`'s "README documents the project" is modified as a whole.
- The diff against `session/20261209-1228` leaves `AGENTS.md`, `docs/agents/` and `.claude/` untouched, as the proposal's out-of-scope list requires.
- The `AGENTS.md` statements on CI are true of the workflow. It runs every README check on PRs to `master`, and the human merges when CI is green.

### Checks run
| Command | Result |
|---|---|
| `npm ci --ignore-scripts` | OK, installs under `engine-strict` on Node 26.4.0 |
| `npm run lint` | exit 0 |
| `npm run format:check` | exit 0, the workflow file passes Prettier |
| `npm run check` | exit 0, 0 errors, 0 warnings |
| `npm run test:unit` | 28 files and 302 tests passed, including `src/ci.test.ts` and `src/project.test.ts` |
| `npm run test:e2e -- e2e/home.spec.ts` | 4 passed, no browser needed |
| `npx openspec validate --all --strict` | 18 passed, 0 failed |
| `npx openspec validate ci-pr-checks --strict` | valid |
| `npx commitlint --from origin/master --to HEAD` | exit 0 |
| `npm audit` | exit 1 with 6 vulnerabilities (4 moderate, 2 critical): `cross-spawn`, `esbuild` and `drizzle-kit`'s dependencies. In the workflow this becomes a `::warning::`, not a failure. |
| `git status` after all runs | clean |

- The first `npm audit` run was blocked by the sandbox network allowlist. I re-ran it with `registry.npmjs.org` allowed.
- Actions tags: `actions/checkout@v7` and `actions/setup-node@v7` both exist (checked with `git ls-remote --tags`).

### Completeness
Tasks: 6/6. Requirements: 8/8 in `ci-checks`, plus the `dev-environment` and `git-hooks` modifications.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence |
|---|---|---|---|
| CI runs on PRs to master | Trigger and permissions | Yes | `ci.yml:3-12`: only `pull_request` on `master`, `contents: read`, concurrency with `cancel-in-progress`, `timeout-minutes` on all 4 jobs, no `secrets.`. Test `ci.test.ts:28`. |
| CI runs on PRs to master | Environment | Yes | `ci.yml:21-24, 41-44`: `setup-node` with `node-version-file: .nvmrc`, then `npm ci`. Test `ci.test.ts:37`. |
| CI runs on PRs to master | Official actions only | Yes | Only `actions/checkout@v7` and `actions/setup-node@v7`. Test `ci.test.ts:49`. |
| Project checks fail the PR | Project checks reported | Yes | `ci.yml:25-38`: five steps in README order, steps 2 to 5 have `if: ${{ !cancelled() }}`, no `continue-on-error`. Test `ci.test.ts:55` reads the README table. |
| No browser in CI | No browser | Yes | No `playwright install`, `PLAYWRIGHT_BROWSERS_PATH`, `install-deps` or "browser" in the workflow. `playwright.config.ts` has no `projects:`. Test `ci.test.ts:68`. The e2e file I ran passed locally. |
| OpenSpec validated | OpenSpec validated | Yes | `ci.yml:45`; `package.json:28` has the dev dependency; installed version 1.8.0. Test `ci.test.ts:81`. |
| OpenSpec validated | Validation passes today | Yes | The command above exits 0. |
| PR commits checked | PR commits checked | Yes | `ci.yml:50-61`: `fetch-depth: 0`, the shas through `env:`, no `--config`. Test `ci.test.ts:91`. |
| PR commits checked | Same rules as the hook | Yes | The command above exits 0. |
| Audit warns only | Audit warns only | Yes | `ci.yml:75`: `npm audit \|\| echo "::warning::..."`, no `needs`, no `continue-on-error`. Test `ci.test.ts:104`. |
| Dependabot alerts only | No Dependabot file | Yes | `.github/` holds only `pull_request_template.md` and `workflows/`. Test `ci.test.ts:110`. |
| Dependabot alerts only | Manual step documented | Yes | `README.md:269-271` (Dependabot paragraph at the end of the file) |
| CI documented | README states what CI runs | Yes | `README.md:257-260` |
| CI documented | Manual step for the first PR | Yes | `README.md:249-253`, heading "CI (first PR to `master`)" under "Manual steps" |
| CI documented | AGENTS.md accurate | Yes | The file is unchanged and its CI statements hold. |
| README documents the project (modified) | CI documented | Yes | The README sections above, plus the test `project.test.ts:52`. |
| Hook checks by hand are isolated | Throw-away clone | Yes | `README.md:233-235` says to clone to `$TMPDIR/hooks-check`, run `npm ci` there, never touch a real branch or the shared `.git/config`, and delete the clone. The old "delete the files and the commits" text is gone. Test `project.test.ts:50`. |

### Quality
- The workflow follows `design.md`: four independent jobs, no cache, no browser, only official actions, and version-locked OpenSpec.
- `ci.test.ts` asserts each scenario by parsing the workflow with `yaml`, which is already a dependency. No new runtime dependency was added.
- No dead code, and no changes outside the scope.

### Blocking findings
None.

### Non-blocking notes
1. `README.md:246-247`, "Git hooks": the "Fresh worktree" bullet creates `git worktree add ../hooks-check-wt` inside `$TMPDIR`, but the cleanup is only `rm -rf "$TMPDIR/hooks-check"` (`README.md:235`). That leaves `$TMPDIR/hooks-check-wt` behind, and it fails `AGENTS.md`'s rule to delete temporary files when done. Suggest also removing `$TMPDIR/hooks-check-wt`.
2. The `Environment` test (`ci.test.ts:37-47`) computes the `npm ci` index twice and checks that it is the first `run` step. It passes, but it could be simpler.
3. The 6 `npm audit` findings (`cross-spawn`, `esbuild`, `drizzle-kit`) are warnings by design. `@fission-ai/openspec` adds no finding that I could see, but I didn't check which dependency introduced each one.
4. The real CI run can't happen before the first PR to `master`. The README's "CI (first PR to `master`)" manual step covers it.
