## Why

The add-recipe browser test names its recipe and new ingredient from the project only, and the database persists across retries. If an attempt fails after the save, the ingredient already exists, so every retry fails too and the retries of `browser-test-retries` cannot rescue the run (note 1 of its evaluation report).

## What Changes

- In `tests/e2e/browser/add-recipe.spec.ts`, the recipe and new ingredient names include `testInfo.retry`, so each attempt uses its own names.
- Remove the one-off "Flaky browser test" step from `docs/manual-steps.md`: the human does not want it.

Out of scope: any other test, the shared fixtures, the retry and trace settings, cleaning the database between attempts, and every other manual step.

Dependencies: none.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `browser-tests`: "Add a recipe flow" also requires that a retry can pass after an attempt that saved.

## Impact

`tests/e2e/browser/add-recipe.spec.ts` and `docs/manual-steps.md`. No product code, dependency or workflow changes.
