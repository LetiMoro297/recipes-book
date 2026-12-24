## Context

`e2e/` holds the spec files, `support.ts` and `global-setup.ts`. Paths in them are of two kinds: relative imports (depend on the file's place) and file reads such as `tests/fixtures/...` or `.cache/...` (relative to the working directory, the repository root).

## Goals / Non-Goals

**Goals:** same suite, new folder. **Non-Goals:** any refactoring of the tests; a path alias.

## Decisions

- **`git mv`**, so history follows the files.
- **Only relative imports that leave the folder change** (`../src/` → `../../src/`, in `support.ts` and `deploy.spec.ts`). Imports between test files and working-directory paths stay as they are.
- **`tsconfig.json` includes `tests/e2e`**, not `tests`: the fixtures are data. A stale entry would not fail: the tests would silently stop being type-checked, so a unit test checks it.
- **The lasting conditions are checked in `src/project.test.ts`**, with the other checks on the repository's layout.
- **`playwright.config.ts` stays at the root**: only its `testDir`, `globalSetup`, import and comment change.
- Vitest (`src/**/*.test.ts`), ESLint, Prettier, the `test:e2e` script and CI need no change.

## Risks / Trade-offs

- [`staging-site`, now integrated in the session branch, adds no file under `e2e/`] → nothing to move from it.
