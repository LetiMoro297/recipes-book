## Why

The human opens the PR `develop` → `master` on GitHub and the Orchestrator drafts its description on request (`docs/agents/orchestrator.md`, §4.9): the sessions merged into `develop` since the last PR, one line each. GitHub pre-fills a new PR with `.github/pull_request_template.md`; there is none yet, so every description starts from a blank box and the "merge only when CI is green" rule (`AGENTS.md`, "Git conventions") is not visible where the human merges.

## What Changes

- Add `.github/pull_request_template.md`: a "Sessions" section with one list line per session merged into `develop` since the last PR, and a checklist with "CI is green".
- `README.md` mentions the template next to the commit conventions.
- No new runtime dependency.

## Capabilities

### New Capabilities

- `pr-template`: the content of the pull request template for PRs `develop` → `master`.

### Modified Capabilities

None.

## Dependencies

None.

## Out of scope

- The CI workflow itself (`ci-pr-checks`) and the commit hooks (`git-hooks`).
- A skill or process step that drafts the PR text (a later process session, see the roadmap ideas).
- Changing `docs/agents/orchestrator.md` or any other process document: §4.9 already describes the description, the template follows it.
- Templates for issues, or other PR templates (only PRs to `master` exist).

## Impact

- New file `.github/pull_request_template.md` (checked by `npm run format:check`, which already covers it).
- New unit test `src/pr-template.test.ts`.
- `README.md`: one line.
