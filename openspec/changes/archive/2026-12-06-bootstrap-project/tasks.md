## 1. Project scaffold

- [x] 1.1 Create the SvelteKit + TypeScript project with npm and `adapter-node`; keep only a placeholder home page titled "Recipes Book"; remove scaffold demo content
- [x] 1.2 Add `.npmrc` (repository-local npm cache and node-gyp headers directory, `engine-strict`), `.nvmrc` (`26`) and `engines.node` in `package.json`; update `.gitignore` (see design D8); install with the cache under `.cache/` and check `npm config get cache` and `npm config get devdir` resolve inside `.cache/` and `git status` is clean
- [x] 1.3 Add the `build` and `start` scripts (migrate then `node build`, `HOST` defaulting to `127.0.0.1`, overridable `HOST` and `PORT`)
- [x] 1.4 Add HTTP-only e2e tests (no browser, `request` fixture) for the home page (200, title, no login redirect, 404 on unknown path), the default loopback binding, and `HOST=0.0.0.0` checked from the listening address printed at start-up, with no inbound connection from the network

## 2. Database

- [x] 2.1 Add `drizzle-orm`, `better-sqlite3` and dev dependencies `drizzle-kit`, types; add `schema.ts` (empty) and `drizzle.config.ts`
- [x] 2.2 Implement `createDb(path)` and the lazily created shared instance (`DATABASE_PATH`, default `data/recipes.db`, directory creation, WAL, foreign keys) in `src/lib/server/db/index.ts`, with unit tests (path, directory creation, foreign keys on)
- [x] 2.3 Implement `runMigrations(db)` and `scripts/migrate.ts`; add the `db:generate` and `db:migrate` scripts
- [x] 2.4 Generate the initial migration (`drizzle-kit generate --custom`, containing only `SELECT 1;`) and commit `drizzle/`
- [x] 2.5 Unit tests for migrations: apply on a new file, apply twice is idempotent, a table added in a test schema is created by a generated migration (generated into a temporary directory, not into `drizzle/`)
- [x] 2.6 Check `npm start` against a missing DB file creates it, and a failing migration prevents the server from listening; cover with an e2e or script-level test
- [x] 2.7 Check the production client bundle contains no code of the database module (test or documented command)

## 3. PWA shell

- [x] 3.1 Create the placeholder icons (192, 512, maskable 512) in `static/icons/`
- [x] 3.2 Add `static/manifest.webmanifest` and link it with a `theme-color` meta in `src/app.html`
- [x] 3.3 Add the stub `src/service-worker.ts` (install `skipWaiting`, activate `clients.claim`, no fetch handler, no cache)
- [x] 3.4 HTTP-only e2e tests (no browser): manifest linked from `/` and served as valid JSON with the required fields, each icon served with an image content type and its real size matching the declared one, `/service-worker.js` served with a JavaScript content type
- [x] 3.5 Remove the browser-based tests (service worker active and controlling, Chromium installability); they become manual steps in the README (task 5.1)

## 4. Quality tools

- [x] 4.1 Configure ESLint, Prettier and `svelte-check`; add the `lint`, `format`, `format:check` and `check` scripts; ignore generated and cache paths; make them pass
- [x] 4.2 Configure Vitest (`test:unit`, Node environment, `src/**/*.test.ts`)
- [x] 4.3 Configure Playwright as a test runner only: no browser projects, production `webServer` on its own port and throw-away database; keep the `test:e2e` script; remove the `e2e:install` script and `PLAYWRIGHT_BROWSERS_PATH`; make the suite pass with no browser installed
- [x] 4.4 Check that the unit and e2e suites leave `data/recipes.db` untouched and `git status` clean
- [x] 4.5 Check that no tool wrote outside the repository (npm cache, node-gyp headers, temporary files) and that no browser was downloaded
- [x] 4.6 Add `.worktrees/` to `.gitignore` and to the ignore lists of ESLint, Prettier (`.prettierignore`), Vitest and `svelte-check`, and any other tool that scans the project; check with a copy of the project in `.worktrees/other/` containing a lint error, an unformatted file, a type error and a failing unit test that all checks still pass and `git status` is clean (remove the copy afterwards)

## 5. Documentation

- [x] 5.1 Update `README.md`: description, stack (Playwright as an HTTP-level test runner, no browsers), coding conventions (design D12, including the `.worktrees/` rule), setup and run (Node 26 via `.nvmrc`, `npm ci`, `npm run db:migrate`, `npm run build`, `npm start`, `DATABASE_PATH`, `HOST`, `PORT`; no browser install), manual steps (service worker registered, active and controlling the page and responses unchanged; install the PWA from Chromium on `http://localhost`), and the project checks with the exact commands
- [x] 5.2 Fresh-clone check: follow the README from a clean clone and run every project check; fix the README where a step is missing
- [x] 5.3 Final pass: map every spec scenario to a test, a check command or a manual README step (spec `project-checks`, "Spec scenarios covered by tests")
