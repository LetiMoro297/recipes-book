## 1. Move

- [x] 1.1 Note the number of tests listed by `npx playwright test --list`, then `git mv e2e tests/e2e`
- [x] 1.2 Fix the `../src/` imports in `tests/e2e/support.ts` and `tests/e2e/deploy.spec.ts`
- [x] 1.3 Point `playwright.config.ts` (`testDir`, `globalSetup`, import, comment) and `tsconfig.json` (`include`) to `tests/e2e`
- [x] 1.4 Check that `npx playwright test --list` lists the same number of tests and `npm run check` passes (it covers `tests/e2e`)
- [x] 1.5 Add a small unit test in `src/project.test.ts` for the scenarios "Tests in their folder" and "Tests type-checked": every tracked `*.spec.ts` is in `tests/e2e/`, `playwright.config.ts` has it as `testDir`, there is no `e2e/` folder at the root, and `tsconfig.json` includes `tests/e2e`

## 2. Docs

- [x] 2.1 Update the `e2e/` paths in `docs/conventions.md` and `docs/manual-steps.md`
- [x] 2.2 `git grep -nE "(^|[^/])e2e/"` outside `openspec/`, `docs/roadmap.md` and `docs/model-ratings.md` finds no old path

## 3. Verify

- [x] 3.1 Run the local checks (lint, formatting, types, unit tests)
- [x] 3.2 Run each moved spec file, one at a time (`npm run test:e2e -- tests/e2e/<file>`)
