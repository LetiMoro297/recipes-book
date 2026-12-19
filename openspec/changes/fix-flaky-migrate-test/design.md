## Context

`migrate.test.ts` and `schema.test.ts` run `execFileSync('npx', ['drizzle-kit', 'generate', ...])`. `npx` resolves the package on every call, adding a process and file lookups. With all unit test files running in parallel workers these tests pass the 5 s default timeout of Vitest (about 2 s alone).

`.github/pull_request_template.md` was changed by 3c76cce (sections "What changes for users", "Other changes", "Checklist"); `src/pr-template.test.ts` and the `pr-template` spec still describe the old topic sections.

## Decisions

- **Call `node_modules/.bin/drizzle-kit` directly.** `drizzle-kit` is already a dev dependency, so the binary exists after `npm ci`; skipping `npx` removes the resolution cost. The path is relative to the project root, which is the working directory of `npm run test:unit` (the tests already read `drizzle/` the same way).
- **Timeout on the two spawning tests only, 30 s** (third argument of `it`). Reason: only they spawn a process; a low default still catches hangs in the others. Not a global `testTimeout`.
- **No retry.** A retry would hide real failures.
- **The PR template is the source of truth.** The spec delta and the test follow it; neither the template nor the `/pr-description` skill is touched (already aligned by 3c76cce). The "What changes for users" section holds only a guidance comment, so the test checks the comment and no list item there; "Other changes" keeps the empty list item check.
- **No new dependency.**

## Verification

Run `npm run test:unit` three times in a row; all runs must pass. The timing and process-level scenarios are checked by running the suite and by reading the tests, no extra automated test. The `pr-template` scenarios are covered by the aligned `src/pr-template.test.ts`.

## Risks

- A different `node_modules` layout (for example a `bin` path that differs on Windows) would break the path: the project targets macOS and Linux CI only.
- The next change to the PR template needs its spec and test updated in the same change.
