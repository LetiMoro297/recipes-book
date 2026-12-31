## 1. Kind of device

- [x] 1.1 Add the module that decides shared or dedicated (design: order, errors, project checkout). Unit tests on throw-away project folders: environment wins over a broken file; checkout and worktree; missing file and missing value; invalid JSON, array, unreadable file, unknown value
- [x] 1.2 `tools-env.ts`: apply the design's table; `~/.wrangler` stop and `.cache/tmp` only when shared. Update `tools-env.test.ts`: every case sets `RECIPES_DEVICE` (or removes it, in a folder with no settings) and `HOME`; shared and dedicated scenarios
- [x] 1.3 `tests/e2e/server.spec.ts`: the "write nothing" test sets `RECIPES_DEVICE=shared`

## 2. Browser commands

- [x] 2.1 Add the wrapper script and use it in `browsers:install` and `test:browser`. Test: environment on both kinds of device, arguments and exit code
- [x] 2.2 Update the browser test of `src/project.test.ts` to the new commands

## 3. Ignored worktrees

- [x] 3.1 Add `.claude/worktrees/` to `.gitignore`, `eslint.config.js`, `vite.config.ts` and `tsconfig.json`; extend the tests of `src/project.test.ts`; update the rule in `docs/conventions.md`

## 4. Configuration and documentation

- [x] 4.1 Rewrite `.env.example` (design); test that it names each setting
- [x] 4.2 `README.md`: ordered setup (choice of the computer before `npm run dev`), the two variables, the settings template's entries, Claude Code requirements, dedicated to shared (remove the npm line, copy the template), "Nothing is written outside the repository" only with `shared`, standard locations otherwise
- [x] 4.3 `docs/conventions.md`: rule "a new customisable setting updates `.env.example` and the README in the same change"; remove the macOS browser notes, linking `docs/agents/devices/shared.md`; say where browsers are installed on each kind of device
- [x] 4.4 `docs/manual-steps.md`: cache, browser install and missing browsers for both kinds of device; "Fresh clone" on a shared computer sets `shared` first

## 5. Checks

- [x] 5.1 Lint, formatting, types, unit tests, `npm run test:e2e -- tests/e2e/server.spec.ts`, `openspec validate device-defaults --strict`
