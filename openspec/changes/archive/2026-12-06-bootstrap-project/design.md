## Context

Empty repository apart from the agent workflow (see `AGENTS.md`). Installed tooling: Node 26.4, npm 11. Nothing may be written outside the repository (`AGENTS.md`), which constrains where npm keeps its cache. Browsers cannot run inside the agents' sandbox, so no browser is used in this change. Motivation and scope: `proposal.md`; behaviour: `specs/`.

## Goals / Non-Goals

**Goals:**
- A foundation small enough that later features only add routes, tables and tests.
- One command per check, one way to run the app.

**Non-Goals:**
- Any product UI, domain model or offline logic.
- Production hardening (HTTPS, reverse proxy, autostart).

## Decisions

### D1. SQLite driver: `better-sqlite3`, not `node:sqlite`

`node:sqlite` is built into Node 26 (it loads without flags) and would remove a native dependency. But Drizzle's stable line (`drizzle-orm` 0.45.x, `drizzle-kit` 0.31.x, what npm installs by default) has no `node:sqlite` driver; it exists only in the Drizzle 1.0 pre-releases (`1.0.0-rc`). Building the foundation on a release candidate of the ORM and its migration tool is a worse trade than one native module. `better-sqlite3` is supported by both, synchronous (fine for a single-user app), and widely used.

Alternatives: `node:sqlite` with the 1.0 rc (rejected: pre-release foundation); `libsql`/`@libsql/client` (rejected: more machinery than a local file needs).

Revisit when Drizzle 1.0 is stable: switching drivers is localised to `src/lib/server/db/index.ts`.

### D2. Database module layout

- `src/lib/server/db/schema.ts`: Drizzle schema, empty for now (later changes add tables here).
- `src/lib/server/db/index.ts`: `createDb(path)` opens the file (creates its directory), sets `journal_mode=WAL` and `foreign_keys=ON`, and returns the Drizzle instance; a lazily created shared instance for the app reads `DATABASE_PATH` (default `data/recipes.db`, relative to the working directory, i.e. the project root).
- `src/lib/server/db/migrate.ts`: `runMigrations(db)` applies the migrations in `drizzle/` with Drizzle's migrator.
- `scripts/migrate.ts`: CLI entry for `npm run db:migrate`, calls the two modules above.
- `drizzle.config.ts`: dialect `sqlite`, schema and output (`drizzle/`) paths, same DB path rule.
- `drizzle/`: generated migrations, committed.

These modules import each other with relative paths (no `$lib` alias) so the CLI script can run them outside Vite. The scripts run TypeScript directly with Node 26 type stripping: no extra runner dependency. `src/lib/server/` is SvelteKit's server-only location: importing it from client code fails the build, which gives the "not reachable from the browser" scenario for free.

`createDb(path)` takes the path as a parameter so unit tests use a temporary file and never touch `data/recipes.db`.

### D3. Migration mechanism

Drizzle Kit generates SQL files from the schema (`npm run db:generate` = `drizzle-kit generate`); the Drizzle migrator applies them and records them in its own table (`npm run db:migrate`). With an empty schema Kit has nothing to generate, so the initial migration is created with `drizzle-kit generate --custom` (an empty SQL migration). That exercises the whole mechanism (journal, migrator, bookkeeping table) without a domain table. If Kit refuses to produce it, the Generator stops and asks the Orchestrator.

The initial migration contains a single `SELECT 1;` statement: the migrator rejects a comment-only file, and the no-op statement keeps it applicable.

Migrations are applied explicitly (`db:migrate`) and automatically before the server starts: `npm start` runs `npm run db:migrate` and then `node build`. A failing migration stops the start (shell `&&`). Rejected: applying migrations lazily inside the server (hidden side effect on first request, harder to fail loudly).

Applied migration files are never edited; changes go in a new migration (also written in the README conventions).

### D4. Running the app

`adapter-node`; `npm run build` produces `build/`; `npm start` = migrate, then `node build`. Because there is no login, `start` defaults `HOST=127.0.0.1` (adapter-node's default is all interfaces) and keeps `PORT` overridable (default 3000). Overriding `HOST` is the owner's explicit decision (for example the Tailscale idea in the roadmap). The default must be a value the shell expression can override, for example `HOST=${HOST:-127.0.0.1}`; exact form is up to the Generator.

### D5. PWA

- `static/manifest.webmanifest`, linked from `src/app.html` with `<link rel="manifest">` and a `theme-color` meta.
- Placeholder icons in `static/icons/`: 192x192, 512x512 and a maskable 512x512 PNG, a flat color with a single letter or shape. They are generated once with a throw-away script (no image dependency added) or any local tool; the PNGs are what is committed.
- Service worker: SvelteKit's built-in `src/service-worker.ts`, registered automatically in the production build. Stub: `install` calls `skipWaiting`, `activate` calls `clients.claim`, nothing else (no `fetch` handler, no cache). Later changes fill in caching.
- No `apple-touch-icon` and nothing iPhone-specific (out of scope).

No browser runs in this change (see D7). Automated tests cover the manifest, its link in the page, the icons (content type and real PNG size) and the service worker script, all over HTTP. That the service worker is registered, active and controlling the page, and that the browser offers installation, are manual steps in the README until a future CI change runs browser tests.

### D6. Quality tools

Use the current stable versions at implementation time and the configuration style they scaffold by default (ESLint flat config with `typescript-eslint` and `eslint-plugin-svelte`, `eslint-config-prettier`, Prettier with `prettier-plugin-svelte`). Scripts:

| Script | Command |
|---|---|
| `lint` | `eslint .` |
| `format` | `prettier --write .` |
| `format:check` | `prettier --check .` |
| `check` | `svelte-kit sync && svelte-check --tsconfig ./tsconfig.json` |
| `test:unit` | `vitest run` |
| `test:e2e` | `playwright test` |
| `build`, `start`, `dev`, `db:generate`, `db:migrate` | as above |

Prettier and ESLint ignore generated and cache paths (`.svelte-kit/`, `build/`, `.cache/`, `drizzle/meta/`, `data/`, `playwright-report/`, `test-results/`) and `.worktrees/` (change worktrees the Orchestrator creates inside the repository, so the checks of the main checkout never scan another change's copy). `.worktrees/` is also excluded from Vitest, `svelte-check` (through `tsconfig.json` or its `--ignore` option) and any other tool that scans the project. `.prettierignore` also excludes the process files (`.claude/`, `AGENTS.md`, `docs/`, `openspec/`), which are not formatted by this project. Vitest runs the unit tests in `src/**/*.test.ts` in the Node environment (no browser, no component tests yet).

### D7. E2E setup

Browsers cannot run in the agents' sandbox, and the human decided to run browser tests in a future CI change. Playwright is therefore used only as a test runner: no browser projects, no `page` fixture, no browser download (no `e2e:install` script, no `PLAYWRIGHT_BROWSERS_PATH`). Tests use Node and Playwright's `request` fixture and live in `e2e/`.

`playwright.config.ts` has a `webServer` that builds and starts the production app with the same command as `npm start` on a dedicated port, with `DATABASE_PATH` pointing to a throw-away file (inside `data/`, removed before each run). The production build is used so the tests see what is shipped (including the service worker script and the bundle).

Test groups: home page, manifest and icons, service worker script (all over HTTP); server start-up (spawns `npm start` on a free port and a temporary database: default loopback binding, database creation, failing migration); client bundle (reads `build/client`).

The explicit host scenario must not connect from a non-loopback address (the macOS firewall blocks it): the test starts the server with `HOST=0.0.0.0` and checks the listening address the server prints at start-up (adapter-node's "Listening on http://0.0.0.0:<port>"), without any inbound connection from the network. The default binding test stays as it is.

### D8. Repository-local caches

- `.npmrc` (committed): `cache=.cache/npm` and `engine-strict=true`. The Generator verifies that a relative `cache` resolves inside the repository from the project root; otherwise it uses another committed mechanism, never a manual per-machine setup.
- node-gyp headers: if no prebuilt binary of `better-sqlite3` exists for Node 26, node-gyp downloads the Node headers into the user's home directory by default. A committed setting keeps them in `.cache/` too (e.g. `devdir=.cache/node-gyp` in `.npmrc`). The Generator verifies it (`npm config get devdir`, and that a source build writes nothing outside the repository). If it cannot be kept inside the repository, the Generator stops and asks the Orchestrator.
- `.gitignore` adds at least: `node_modules/`, `.svelte-kit/`, `build/`, `.cache/`, `data/`, `playwright-report/`, `test-results/`, `.worktrees/`, `.env*` (keeping `.env.example` if any).

### D9. Node pin

`package.json` `engines.node` = `>=26 <27`; `.nvmrc` = `26`; `engine-strict=true` in `.npmrc` makes npm fail on other versions.

### D10. Scaffolding

The Generator may scaffold with `npx sv create` / `sv add` (using the cache setting of D8) or by hand, as long as the result matches this design and nothing from the scaffold that this change does not call for is left behind (demo pages, extra add-ons, example `.env`, a different driver). A scaffold into a non-empty directory may need a temporary directory inside the repository (`.cache/`), then copy.

### D11. Dependencies

Runtime (`dependencies`):

| Package | Purpose | Why not existing code / stdlib |
|---|---|---|
| `drizzle-orm` | Typed schema, queries and migrator | Required by the agreed scope (Drizzle ORM) |
| `better-sqlite3` | SQLite driver | See D1: Drizzle's stable line has no driver for built-in `node:sqlite` |

Everything else (SvelteKit, Svelte, Vite, `adapter-node`, TypeScript, `drizzle-kit`, ESLint, Prettier, `svelte-check`, Vitest, Playwright and their plugins/types) is a development dependency; `adapter-node` output is bundled into `build/`.

### D12. Coding conventions (for the README)

- TypeScript in strict mode; no `any` without a justifying comment.
- Svelte 5 runes syntax; no legacy `$:` or stores in new code unless a library requires them.
- Server-only code (database, file access, secrets) lives in `src/lib/server/` or in `*.server.ts` files (e.g. `+page.server.ts`); client code never imports it. Types and pure functions shared by server and client live in `src/lib/`, outside `server/`.
- Schema changes only through the Drizzle schema plus a generated migration; never edit an applied migration, never change the database by hand.
- Unit tests next to the code as `*.test.ts`; e2e tests in `e2e/`.
- A tool that scans the project must ignore `.worktrees/` (change worktrees live there).
- Formatting and lint rules are enforced by the checks, not by review.
- Commits: Conventional Commits (see `AGENTS.md`).

## Risks / Trade-offs

- [`better-sqlite3` is a native module; a prebuilt binary for Node 26 may be missing] → it compiles from source if needed (needs Apple command line tools; headers kept in `.cache/`, see D8). If install fails either way the Generator stops and asks the Orchestrator; it does not silently switch driver.
- [Service worker activation and desktop installability have no automated test] → documented manual steps in the README; the future CI change adds browser tests (Chromium, WebKit) and replaces them.
- [A new tool that scans the project could pick up `.worktrees/`] → whoever adds a tool adds `.worktrees/` to its ignore list (written in the README conventions).
- [No auth and a server bound to loopback only] → intended; opening it to the network is an explicit `HOST` decision by the owner.
- [Empty initial migration is a placeholder] → harmless; the first feature adds real migrations next to it.
