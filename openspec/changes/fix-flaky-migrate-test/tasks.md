## 1. Fix the test

- [ ] 1.1 In `src/lib/server/db/migrate.test.ts`, test "creates a table added to a schema through a generated migration": run `node_modules/.bin/drizzle-kit` instead of `npx drizzle-kit` (same arguments) and pass a 30 s timeout to that `it` (design: "Call `node_modules/.bin/drizzle-kit` directly", "Timeout on this test only")
- [ ] 1.2 Run `npm run test:unit 2>&1 | tail -n 30` three times in a row, once while the e2e suite runs in another terminal: every run passes
- [ ] 1.3 Run the local checks (lint, formatting, types, unit tests)
