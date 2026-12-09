## 1. Workflow

- [x] 1.1 Add the dev dependency `@fission-ai/openspec` at the version of the global install (`openspec --version`; `npm install -D`, lockfile updated, `npm ci` still passes under `engine-strict` on Node 26; if it does not, stop and ask). Check that `npx openspec validate --all --strict` passes locally
- [x] 1.2 Add `.github/workflows/ci.yml` as in the design: trigger, permissions, concurrency; jobs `checks` (the five README commands in order, every step after the first `if: ${{ !cancelled() }}`), `openspec`, `commitlint` (`fetch-depth: 0`, base and head sha through `env:`, no `--config`), `audit` (warning only); Node from `.nvmrc`; official actions pinned by major tag; `timeout-minutes` on every job; no browser installation. Run `npm run format:check`: the file must pass Prettier
- [x] 1.3 Add `src/ci.test.ts` (parses the workflow with `yaml`): scenarios "Trigger and permissions", "Environment", "Project checks reported", "No browser", "OpenSpec validated", "PR commits checked", "Audit warns only", "Official actions only", "No Dependabot file". Also the README table commands are each a step of `checks`

## 2. Docs

- [x] 2.1 `README.md`, "Project checks": state that CI (`.github/workflows/ci.yml`) runs the table's checks plus `openspec validate --all --strict` and commitlint on the PR commits, which fail the PR, and `npm audit`, which only warns; add the Dependabot paragraph (alerts enabled by the human in Settings → Code security → Dependabot alerts, no config file, no update PRs). Add the manual step "CI (first PR to `master`)": the run shows the four jobs, the `checks` log has no browser download, and an `npm audit` finding appears as a warning annotation, not as a failure. `AGENTS.md` is not edited
- [x] 2.2 `README.md`, manual step "Git hooks": replace "Run each commit in a throw-away way: delete the files and the commits afterwards." with the throw-away clone under `$TMPDIR` (`git clone . "$TMPDIR/hooks-check"`, `npm ci` there, delete it afterwards), never on a real branch, never changing the shared `.git/config`; adapt the bullets that mention worktrees or stash so they hold in the clone. `src/project.test.ts`: the README test also expects the throw-away clone and the workflow path

## 3. Verification

- [x] 3.1 Run the commands of the workflow locally: `npm run lint`, `npm run format:check`, `npm run check`, `npm run test:unit`, `npm run test:e2e -- e2e/home.spec.ts`, `npx openspec validate --all --strict`, `npx commitlint --from origin/master --to HEAD`, `npm audit` (the last may warn); `git status` is clean afterwards
