## 1. Fix the drizzle-kit tests

- [x] 1.1 In `src/lib/server/db/migrate.test.ts`, test "creates a table added to a schema through a generated migration": run `node_modules/.bin/drizzle-kit` instead of `npx drizzle-kit` (same arguments) and pass a 30 s timeout to that `it` (design: "Call `node_modules/.bin/drizzle-kit` directly", "Timeout on the two spawning tests only")
- [x] 1.2 In `src/lib/server/db/schema.test.ts`, test "agrees with the schema: generate creates no file": same change, local `node_modules/.bin/drizzle-kit` and a 30 s timeout

## 2. Align the PR template test

- [x] 2.1 In `src/pr-template.test.ts`, align the tests with the current `.github/pull_request_template.md` and the `pr-template` spec delta, without touching the template: header comment; "What changes for users" contains a guidance comment and no list item; "Other changes" has an empty list item to fill; "Checklist" has the unchecked CI task; the level-2 headings are exactly those three, in order, with no title; the README mention test stays (design: "The PR template is the source of truth")

## 3. Verify

- [ ] 3.1 Run `npm run test:unit 2>&1 | tail -n 30` three times in a row: every run passes
- [ ] 3.2 Run the local checks (lint, formatting, types, unit tests)
