## Context

The human cannot run CI before opening the first PR `develop` → `master`, so the workflow is verified statically (reading it, a unit test that parses it) and by running locally the commands it runs. The repository already has: the five project checks (`README.md`), `commitlint.config.js` at the root (`git-hooks`), `.nvmrc` (Node 26), `.npmrc` with `engine-strict=true`, and e2e tests that build and start the production app and need no browser.

## Decisions

- **One workflow, four jobs, trigger `pull_request` on `master`.** The jobs are independent, so they run in parallel and the PR shows which one failed. `pull_request` (not `pull_request_target`, no `push`): it runs the PR's own code with a read-only token and no secrets. `permissions: contents: read` at workflow level. A `concurrency` group per PR with `cancel-in-progress` drops superseded runs.
- **`checks` is one job with one step per check**, not one job per check: each job would repeat checkout, Node setup and `npm ci`. Every step after the first has `if: ${{ !cancelled() }}`, so a failing lint does not hide a failing type check; the first failure still fails the job. Steps run the exact commands of the README table (`npm run lint`, `npm run format:check`, `npm run check`, `npm run test:unit`, `npm run test:e2e`), so CI and the README cannot drift unnoticed (a test compares them).
- **Node and install.** `actions/setup-node` with `node-version-file: .nvmrc` (one place pins Node), then `npm ci`. `npm ci` runs `prepare`, which sets `core.hooksPath` in the runner's checkout: harmless. No dependency cache: unverifiable before the first PR and `.npmrc` moves the npm cache into the workspace; it can be added later if the run is slow.
- **No browsers.** The e2e tests are HTTP-level (`playwright.config.ts` has no browser project), so the workflow never runs `playwright install` nor sets a browser path. This also keeps the `dev-environment` rule "no browser is downloaded or launched by any project command". Browser e2e in CI is a roadmap idea.
- **OpenSpec in CI: dev dependency `@fission-ai/openspec`**, version of the install in use today (1.8.0), run as `npx openspec validate --all --strict` (npx finds the local binary, nothing is downloaded at run time). Rejected: `npx @fission-ai/openspec@x` in the workflow (the version would live only in the workflow, outside the lockfile and the audit), and a global install step (same, and slower). The human's global install is not changed. The Generator must check that the package installs under `engine-strict` on Node 26; if it does not, stop and ask the Orchestrator.
- **commitlint on the PR commits.** `actions/checkout` with `fetch-depth: 0` (the range needs the history), then `npx commitlint --from <base sha> --to <head sha>` using `github.event.pull_request.base.sha` and `.head.sha`, passed through `env:` and not interpolated into the script. No `--config`: the root `commitlint.config.js` is picked up, the same rules as the `commit-msg` hook. The preset ignores `Merge branch ...` and `Merge pull request ...` messages, so the merge commits of the integration flow pass. Checked on the repository today: every commit in `origin/master..develop` is a Conventional Commit or a merge message.
- **`npm audit` is a warning.** A job `audit` (checkout, setup-node, then `npm audit` that, on a non-zero exit, prints a `::warning::` annotation and lets the job succeed). `npm audit` reads `package-lock.json`, so it needs no `npm ci`. Level: any severity, dev dependencies included: the goal is to be informed, not to block the human's merge.
- **Dependabot: no file.** `.github/dependabot.yml` configures update PRs, which the human does not want; alerts are a repository setting. The README documents the click path (Settings → Code security → Dependabot alerts) as a manual step by the human.
- **Actions.** Only the official `actions/checkout` and `actions/setup-node`, pinned by major tag (the latest major that the Generator can verify exists, e.g. through the releases of each action; fallback `v5` for both). Each job has a `timeout-minutes` so a hung e2e server cannot run for hours.
- **Tests.** A unit test `src/ci.test.ts` parses `.github/workflows/ci.yml` with the `yaml` package (already a dependency) and asserts what the scenarios state: trigger, permissions, one step per README check, no browser installation, the commitlint range, the audit step never failing. It also asserts that no `.github/dependabot.yml` exists. The real run is a manual step on the first PR.
- **README manual step "Git hooks".** The commit tests are made in a throw-away clone (`git clone . "$TMPDIR/hooks-check"`, then `npm ci` there): the clone has its own `.git/config`, branches and stash, so nothing touches a real branch, the shared `.git/config` of the worktrees, or the stash stack. The clone is deleted afterwards.

## New dependencies

| Package | Purpose | Why not existing code or the standard library |
|---|---|---|
| `@fission-ai/openspec` (dev) | `openspec validate --all --strict` in CI | The validator is the project's own tooling; nothing else validates the specs. Locked in `package-lock.json` instead of living in the workflow |

No runtime dependency.

## Risks / Trade-offs

- The workflow cannot run before the first PR: a mistake shows up there. Mitigation: the unit test, running each command locally, and the "CI" manual step.
- `npm audit` warns on every run while a vulnerability without fix exists: accepted, it never blocks.
- The first PR range holds all of `develop` since `master`; a non-conforming commit there would fail `commitlint`. Checked today: none. Past commits are not rewritten (out of scope).
- `@fission-ai/openspec` adds transitive dependencies to the lockfile and to the audit surface.
