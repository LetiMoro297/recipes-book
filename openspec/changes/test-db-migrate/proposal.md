## Why

The `database` scenario "Default location" was checked by a manual step, which `trim-manual-steps` dropped. Nothing automated runs the `npm run db:migrate` script itself on an empty location and checks the file and the tables it creates.

## What Changes

- Add a unit test in `src/lib/server/db/migrate.test.ts` that runs the `scripts/migrate.ts` logic on an empty temporary location and asserts the database file and its tables exist.
- Cite that test in the `database` scenario "Default location".

## Out of scope

- Any code or behaviour change.
- Other scenarios and other specs, other docs.
- The "Back link" note from the `trim-manual-steps` evaluation.

## Dependencies

none

## Impact

`src/lib/server/db/migrate.test.ts`, spec `database`. No runtime behaviour change.
