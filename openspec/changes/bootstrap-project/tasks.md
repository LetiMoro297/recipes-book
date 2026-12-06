## 1. Project scaffold

- [x] 1.1 Create the SvelteKit + TypeScript project with npm and `adapter-node`; keep only a placeholder home page titled "Recipes Book"; remove scaffold demo content
- [x] 1.2 Add `.npmrc` (repository-local npm cache and node-gyp headers directory, `engine-strict`), `.nvmrc` (`26`) and `engines.node` in `package.json`; update `.gitignore` (see design D8); install with the cache under `.cache/` and check `npm config get cache` and `npm config get devdir` resolve inside `.cache/` and `git status` is clean
- [x] 1.3 Add the `build` and `start` scripts (migrate then `node build`, `HOST` defaulting to `127.0.0.1`, overridable `HOST` and `PORT`)
- [ ] 1.4 Add an e2e test for the home page (200, title, no login redirect, 404 on unknown path) and for the default loopback binding

## 2. Database

- [x] 2.1 Add `drizzle-orm`, `better-sqlite3` and dev dependencies `drizzle-kit`, types; add `schema.ts` (empty) and `drizzle.config.ts`
- [x] 2.2 Implement `createDb(path)` and the lazily created shared instance (`DATABASE_PATH`, default `data/recipes.db`, directory creation, WAL, foreign keys) in `src/lib/server/db/index.ts`, with unit tests (path, directory creation, foreign keys on)
- [x] 2.3 Implement `runMigrations(db)` and `scripts/migrate.ts`; add the `db:generate` and `db:migrate` scripts
- [x] 2.4 Generate the empty initial migration (`drizzle-kit generate --custom`) and commit `drizzle/`
- [x] 2.5 Unit tests for migrations: apply on a new file, apply twice is idempotent, a table added in a test schema is created by a generated migration (generated into a temporary directory, not into `drizzle/`)
- [x] 2.6 Check `npm start` against a missing DB file creates it, and a failing migration prevents the server from listening; cover with an e2e or script-level test
- [x] 2.7 Check the production client bundle contains no code of the database module (test or documented command)

## 3. PWA shell

- [x] 3.1 Create the placeholder icons (192, 512, maskable 512) in `static/icons/`
- [x] 3.2 Add `static/manifest.webmanifest` and link it with a `theme-color` meta in `src/app.html`
- [x] 3.3 Add the stub `src/service-worker.ts` (install `skipWaiting`, activate `clients.claim`, no fetch handler, no cache)
- [ ] 3.4 E2E tests (Chromium and WebKit): manifest linked and valid, icons 200 with the declared sizes, service worker registered, active and controlling after reload, responses unchanged
- [ ] 3.5 Chromium-only e2e test: `Page.getInstallabilityErrors` reports no error on `http://localhost`

## 4. Quality tools

- [x] 4.1 Configure ESLint, Prettier and `svelte-check`; add the `lint`, `format`, `format:check` and `check` scripts; ignore generated and cache paths; make them pass
- [x] 4.2 Configure Vitest (`test:unit`, Node environment, `src/**/*.test.ts`)
- [ ] 4.3 Configure Playwright: projects `chromium` and `webkit`, production `webServer` on its own port and throw-away database, browsers in `.cache/playwright`; add the `e2e:install` and `test:e2e` scripts; install the browsers and make the e2e suite pass in both
- [ ] 4.4 Check that the unit and e2e suites leave `data/recipes.db` untouched and `git status` clean
- [ ] 4.5 Check that no tool wrote outside the repository (npm cache, node-gyp headers, Playwright browsers, temporary files); apply the `TMPDIR` mitigation from the design if needed, otherwise report it

## 5. Documentation

- [x] 5.1 Write `README.md`: description, stack, coding conventions (design D12), setup and run (Node 26 via `.nvmrc`, `npm ci`, `npm run e2e:install`, `npm run db:migrate`, `npm run build`, `npm start`, `DATABASE_PATH`, `HOST`, `PORT`), manual steps (install the PWA from Chromium on `http://localhost`), and the project checks with the exact commands
- [ ] 5.2 Fresh-clone check: follow the README from a clean clone and run every project check; fix the README where a step is missing
- [ ] 5.3 Final pass: map every spec scenario to a test, a check command or a manual README step (spec `project-checks`, "Spec scenarios covered by tests")
