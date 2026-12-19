## Why

`npm run test:unit` is not green:

- Two tests spawn `npx drizzle-kit generate`: "creates a table added to a schema through a generated migration" (`src/lib/server/db/migrate.test.ts`) and "agrees with the schema: generate creates no file" (`src/lib/server/db/schema.test.ts`). Alone each takes about 2 s; under full-suite CPU contention they exceed Vitest's default 5 s timeout and fail at random.
- `src/pr-template.test.ts` fails 7 tests on `develop`. Commit 3c76cce (a process session approved by the human) changed `.github/pull_request_template.md` to the sections "What changes for users" and "Other changes" (plus "Checklist") but not the test nor the `pr-template` spec, which still describe the old topic sections.

## What Changes

- The two drizzle-kit tests call the local `node_modules/.bin/drizzle-kit` directly instead of going through `npx` (no package resolution, one process less) and get an explicit 30 s timeout.
- The `pr-template` spec describes the current template, and `src/pr-template.test.ts` is aligned with it. The template is the source of truth and is not touched.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `project-checks`: the unit suite passes reliably under load.
- `pr-template`: the template sections are "What changes for users", "Other changes" and "Checklist".

## Impact

- `src/lib/server/db/migrate.test.ts`, `src/lib/server/db/schema.test.ts`, `src/pr-template.test.ts`.
- No runtime or dev dependency, no change to the app, the migrations, the PR template or the global Vitest configuration.

## Dependencies

None.

## Out of scope

- A global `testTimeout` in `vite.config.ts`: the other tests are fast and a low default still catches hangs.
- `.github/pull_request_template.md` and the `/pr-description` skill: already changed by 3c76cce.
- Other tests, the e2e suite, CI.
