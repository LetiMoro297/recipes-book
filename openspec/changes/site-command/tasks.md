## 1. Shared data step and dev

- [x] 1.1 In `package.json` add `data:update`; make `start`, `dev` use it and add `site` (design.md, "`data:update`", "`site`"). Update `README.md` "Content" (import at start and at dev)
- [x] 1.2 In `e2e/support.ts` generalise `start` to run any npm script (default `start`) and use it for `dev`; keep the existing callers working
- [x] 1.3 E2E in `e2e/site-command.spec.ts` for content-import "Data update before start and dev": valid content, invalid content (errors printed, exit 0, previous data kept), failing migration, and `npm run dev` on a database with no migration applied (`GET /schedario` answers 200). Run it with `npm run test:e2e -- e2e/site-command.spec.ts`

## 2. Site command

- [x] 2.1 Create `src/lib/server/site-command.ts` with `resolveBrowser` and `siteUrl` (design.md, "Opening the browser") and unit test `site-command.test.ts`: default Chrome, case-insensitive names, unknown name gives a warning listing the known ones, URL from `HOST` and `PORT` (unset, loopback, wildcard, specific host)
- [x] 2.2 Create `scripts/site.ts` (design.md, "`site`: shell chain then one Node script")
- [x] 2.3 E2E in `e2e/site-command.spec.ts` for app-runtime "Site command" with the fake `open` on `PATH`: default browser, named browser, unknown browser, browser not installed, opened only once the server answers, port already taken, stopped with SIGINT. Run it
- [x] 2.5 Unit test in `src/project.test.ts` for dev-environment "Browsers only from the site command": no script installs a browser, only `scripts/site.ts` launches one, through `open`
- [x] 2.4 Run `npm run lint`, `npm run format:check`, `npm run check`, `npm run test:unit`

## 3. Docs

- [x] 3.1 `README.md`: in "Setup and run" describe `npm run site [browser]` (known browsers, default Chrome, fallback, macOS) and that `npm run dev` runs the data step; in "Manual steps" add "Site command": `npm run site`, `npm run site firefox`, `npm run site nonsense` (warning, default browser), and `npm run dev` after checking out a branch with a new migration (`/schedario` answers 200)
- [x] 3.2 Run `npm run format:check`; run `npm run site` once by hand and confirm the browser opens the site
