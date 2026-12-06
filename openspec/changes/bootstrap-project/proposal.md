## Why

The repository has the agent workflow and OpenSpec but no application code and no `README.md`. Every later feature (recipes, ingredients, seasonality, ...) needs the same foundation: a runnable app, a database with migrations, an installable PWA shell and a defined set of quality checks. Doing it once, first, keeps the feature changes small.

## What Changes

- SvelteKit + TypeScript scaffold, managed with npm, built with `adapter-node` and started as a Node server on the human's PC. Single user, no login; the server listens on loopback only by default.
- Node 26 pinned (`engines` in `package.json`, `.nvmrc`).
- SQLite through Drizzle ORM: server-side connection to a DB file in a git-ignored directory, and a working migration mechanism (generate and apply). No domain tables.
- PWA shell: web app manifest, placeholder icons, stub service worker. Installable from a desktop browser on `localhost`.
- Quality tools: ESLint, Prettier, `svelte-check`, Vitest (unit), Playwright as a test runner for e2e tests that do not open a browser (HTTP requests, server start, migrations, bundle). No browser is downloaded or launched.
- npm cache and node-gyp headers stored in `.cache/` inside the repository (git-ignored).
- `.worktrees/` (change worktrees created inside the repository by the Orchestrator) is git-ignored and ignored by every tool that scans the project.
- `README.md`: project description, stack, coding conventions and the project checks with their exact commands. The checks complete the evaluation criteria.
- ADR `0001` records the product decision: personal, self-hosted, single-user PWA.

## Capabilities

### New Capabilities

- `app-runtime`: build and start the app as a Node server, single user, no login, loopback-only by default.
- `database`: server-side SQLite connection, DB file location, generate/apply migrations.
- `pwa-shell`: web app manifest, icons and stub service worker that make the app installable on desktop (manifest and icons verified by HTTP tests; service worker activation and installability verified manually).
- `dev-environment`: pinned Node version, repository-local caches, `README.md` content.
- `project-checks`: the lint, format, type, unit and e2e checks and their npm commands.

### Modified Capabilities

None.

## Impact

- New: `package.json`, lockfile, SvelteKit/Vite/TypeScript/ESLint/Prettier/Vitest/Playwright/Drizzle config, `src/`, `static/`, `drizzle/`, `e2e/`, `.nvmrc`, `.npmrc`, `README.md`, `docs/adr/0001-*.md`.
- Modified: `.gitignore`.
- New runtime dependencies: `drizzle-orm`, `better-sqlite3` (see `design.md`).
- Dependencies on other changes: none.

## Out of scope

- Domain tables, recipes, ingredients, any product feature or real UI beyond a placeholder home page.
- Authentication or multi-user support.
- Offline behaviour: the service worker is a stub, no caching or offline page (later changes).
- iPhone home screen install and HTTPS (later; needs HTTPS).
- Deployment tooling (Docker, process manager, autostart) and CI.
- Browser e2e tests (Chromium, WebKit): browsers cannot run in the agents' sandbox, so they are left to a future CI change. Until then, the service worker behaviour in a browser and the desktop installability are manual steps in `README.md`.
