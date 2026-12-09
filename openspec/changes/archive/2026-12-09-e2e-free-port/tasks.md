## 1. Free port in the e2e config

- [x] 1.1 In `playwright.config.ts`, remove the fixed 4179: pick the port once per run with the `freePort()` helper from `e2e/support.ts`, hand it to workers through an environment variable set only when unset, and use it for `webServer.env.PORT`, `webServer.url` and `use.baseURL` (design: "Pick the port in the config")
- [x] 1.2 Run `npm run test:e2e 2>&1 | tail -n 30`: the whole suite passes with no literal port left (`grep -rn 4179` finds nothing outside archived changes and the roadmap)
- [x] 1.3 Check "Former fixed port is busy": listen on 4179 (for example `node -e "require('net').createServer().listen(4179)"` in another terminal), run `npm run test:e2e -- e2e/home.spec.ts`: it passes
- [x] 1.4 Check "Two runs at the same time": run `npm run test:e2e -- e2e/home.spec.ts` in two worktrees at once: both pass

## 2. Documentation

- [x] 2.1 In `README.md`, "Project checks": replace "on port 4179" with a free port picked at every run, and keep the rest of the sentence accurate
- [x] 2.2 In `README.md`, "Manual steps": add the two checks of tasks 1.3 and 1.4 (busy former port, two simultaneous runs) with their expected result
- [x] 2.3 Run the local checks (lint, formatting, types, unit tests)
