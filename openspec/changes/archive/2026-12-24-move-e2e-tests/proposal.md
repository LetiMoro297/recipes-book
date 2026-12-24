## Why

The end-to-end tests live in `e2e/` at the root, while everything else that serves the tests (the synthetic data) is in `tests/`. Gathering them under `tests/` gives one place for tests that do not sit next to the code.

## What Changes

- Move `e2e/` to `tests/e2e/`, keeping file names and history.
- Update every path that points to the old folder: Playwright and TypeScript configuration, relative imports, docs.
- No end-to-end test is added, removed or changed in behaviour; a unit test checks the new layout.

Out of scope:

- Unit tests: they stay next to the code.
- `tests/fixtures/`, the `test:e2e` script and the CI workflow.
- Process documents (`AGENTS.md`, `docs/git.md`, `docs/agents/`, `.claude/`, skills).
- `docs/roadmap.md`, `docs/model-ratings.md` and archived changes (history).

## Dependencies

`synthetic-content` (already integrated).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `project-checks`: the end-to-end tests live in `tests/e2e/`.

## Impact

`e2e/`, `playwright.config.ts`, `tsconfig.json`, `src/project.test.ts`, `docs/conventions.md`, `docs/manual-steps.md`. No application code, dependency or database change.
