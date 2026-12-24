# Git conventions

Read this before you create a branch, commit or merge.

- **Remote**: `origin`, the repository `recipes-book` on the human's personal
  GitHub, over HTTPS. Only the human pushes and deletes branches.
- **Commit identity**: set in this repository's `.git/config` (`user.name`,
  `user.email`), never globally. The email is the GitHub `noreply` address.
- `master` is the main branch; `develop` is the integration branch: sessions
  start from it and merge back into it. Both must always be in a working state.
  Nothing is committed on them directly, except merges (and the initial setup
  commit).
- `develop` reaches `master` only through a PR
  (`docs/agents/orchestrator.md`, §4.9). GitHub enforces it: a ruleset on
  `master` requires a PR and a green `checks` job, and blocks force pushes and
  deletion.
- **Branch names**: `feat/`, `fix/`, `chore/`, `docs/` + `<change-id>`
  (kebab-case, the same as the OpenSpec change); sessions:
  `session/<YYYYMMDD-HHMM>`.
- Commit messages follow
  [Conventional Commits](https://www.conventionalcommits.org/).
- A change branch reaches its session branch with `git merge --squash`, as **one
  commit**: `<type>(<change-id>): <description>`, with the trailer
  `Change: <type>/<change-id>`. It includes the archive. Delete the branch with
  `git branch -D`: git does not see it as merged.
- Every other merge uses `--no-ff`.
- **Release tags**: the PR to `master` is titled `release: X.Y.Z`; after the
  deploy, `.github/workflows/deploy.yml` tags the merge commit `vX.Y.Z`. Other
  titles get no tag.
  From the last release: `Y` grows with new features or content, `Z` otherwise,
  `X` only when the human decides.
- **Who commits**: the Planner commits its plan; the Generator commits its own
  work; the Resolver commits its merge; the Orchestrator commits the evaluation
  reports, the archive, `docs/roadmap.md` and process documents, and merges.
  The Evaluator never commits.
