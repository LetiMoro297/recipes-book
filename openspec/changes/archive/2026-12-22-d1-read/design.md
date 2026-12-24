# Design

## Context

See `proposal.md` for the motivation. Constraints:

- Workers have no file system and cannot run `better-sqlite3` or `sharp`.
- D1 is asynchronous. Free plan: 50 queries per request, where one `batch()` counts as one; 100 bound parameters per statement; 10 ms of CPU per request. Foreign keys are always enforced ([D1 limits](https://developers.cloudflare.com/d1/platform/limits/), [Workers limits](https://developers.cloudflare.com/workers/platform/limits/), read on 2026-12-22).
- Agents and tools write only inside the repository (`AGENTS.md`).

**Tried while planning**, in a throw-away project with `@sveltejs/adapter-cloudflare` 10.0.2, `wrangler` 4.176.2, SvelteKit 3, Vite 8 and Drizzle 0.45: build, preview and dev server; this repository's migrations on local D1, applied twice; a failed batch rolling back; a photo read from the build. What did not work the obvious way is marked **Found** below. Not tried: the real project, CI, photos small enough for Vite to inline.

## Goals / Non-Goals

**Goals:** the same pages as today with the same content, from D1, in the Workers runtime; one database module that the later changes extend.

**Non-Goals:** an online database, a way to edit local data, compatibility with `data/recipes.db`.

## Decisions

### 1. Commands

| Command | Does |
|---|---|
| `npm run build` | `vite build`, output in `.cloudflare/output/` |
| `npm start` | `data:update`, then `vite preview` on `HOST` (default `127.0.0.1`) and `PORT` (default 3000), strict port |
| `npm run dev` | `data:update`, then `vite dev` (server code in Node, D1 emulated) |
| `npm run site` | as today, with the same server as `npm start` |
| `npm run db:migrate`, `content:import`, `data:update` | Node scripts on the same local D1 |

`vite preview` runs the built Worker in `workerd`, the real runtime, so the e2e tests check what will be deployed. `wrangler dev` was the alternative: with adapter 10 it adds a second configuration format and nothing else. The preview takes the origin from the request, so `ORIGIN` has no use, and `BODY_SIZE_LIMIT` belonged to `adapter-node`.

### 2. Configuration and local state

- `cloudflare.config.ts` (the format adapter 10 requires) declares the Worker, its compatibility date and the D1 binding `DB`.
- **Found**: the binding needs a fixed `id`. Without it the scripts and the preview derive different local database names, and the site answers 500 on an empty database. Use a placeholder UUID that both read from one place; `cloud-deploy` sets the real one.
- The state folder is `D1_STATE_PATH`, default `data/d1` (`data/` is git-ignored), given to the adapter's `persistState` and to the scripts. Both append `v3`: the adapter does it by itself, the scripts must do it.
- `.cloudflare/` (build output, generated types) is ignored by git, ESLint and Prettier.

### 3. Database module

- One function opens Drizzle on a given D1 binding; `getDb()` returns the one of the running site.
- **Found**: adapter 10 has no `platform.env`. Bindings come from `import { env } from 'cloudflare:workers'`, which works in dev and in the preview. Only the module of `getDb()` imports it, because scripts and unit tests cannot; tests replace that module.
- Its type is declared in `src/app.d.ts`. The generated types refer to the package `cf`, which is not installed.
- Scripts and unit tests get a D1 binding from wrangler's `getPlatformProxy`, through one shared helper that disposes it.

### 4. Migrations

Drizzle's D1 migrator applies the committed `drizzle/` folder, unchanged, from Node. It records in `__drizzle_migrations`, as today, and sends all pending migrations in one batch: a failure applies none. `wrangler d1 migrations apply` was the alternative; it reads our configuration only behind an experimental flag. The online database starts empty, so `cloud-deploy` is free to choose either.

### 5. Reads

The functions of `catalog.ts` and `readChoices` become asynchronous, with the same results. `listCards` today runs about six queries per recipe and would pass the 50-query limit at about nine recipes: it must read whole tables in one `batch()` and join in memory. It shares the assembly of a recipe with `getRecipe`, so both give the same allergens, diet and order. No query puts a list of ids in bound parameters (limit of 100).

### 6. Loading once

- The reader and the validation stay as they are, minus inbox and shrinking. The writer becomes a list of single-row inserts in foreign key order, sent as one `batch()`: D1 commits all or nothing.
- "Loaded" means that any content table has a row. Then the load reads no file, changes nothing and succeeds. There is no `--force`: once `cloud-add` writes to D1, a reload would erase recipes. To start again locally, delete the state folder.
- Two loads at the same time: the second batch breaks on the primary keys and is rolled back.
- `content:import` keeps its name; `yaml-backup` removes it.

### 7. Old entry points

- **Wizard**: pages, drafts and their tests stay; `cloud-add` needs them. The save action answers 503 with one Italian message, without reading the body, so the draft stays in the browser. The choice page says it before anyone starts. Hiding the button and answering 404 was the alternative: it touches more pages, specs and tests, all to be restored.
- **`content:add`**: prints that it is suspended, exits 1, opens nothing.
- **Removed**: `save.ts`, the server-side `photos.ts` of the wizard, `terminal.ts`, `terminal-io.ts`, `shrink-photos.ts`, with their tests. Git keeps them.
- **Kept**: the add core (drafts, questions, YAML, check) and the parser of untrusted drafts (`submit.ts`), without its dependence on `save`.
- `sharp` stays a development dependency: the icon and home drawing scripts and the tests use it.

### 8. Photos until `d1-photos`

The photo route takes the file name from D1 and looks it up in a table of `content/photos/**/*.webp` made at build time (`import.meta.glob` with `?url`), then answers with SvelteKit's `read()`. No path is ever built from the request. Copying the photos into `static/` was the alternative: two copies, and a photo served even when the database does not name it. The table is fixed at build, so tests with their own content use the ids of real photos.

### 9. Files outside the repository

One module sets these variables and must be the first import of `vite.config.ts` and of every script that opens D1:

| Variable | Value |
|---|---|
| `XDG_CONFIG_HOME` | `.cache/cloudflare` |
| `WRANGLER_LOG_PATH`, `WRANGLER_REGISTRY_PATH`, `WRANGLER_CACHE_DIR` | folders under it |
| `WRANGLER_SEND_METRICS` | `false` |
| `CLOUDFLARE_CF_FETCH_ENABLED` | `false` (no request to Cloudflare at start) |
| `TMPDIR` | `.cache/tmp` |

Wrangler prefers `~/.wrangler` to `XDG_CONFIG_HOME` when that folder exists: the module then stops with a message. It only checks that the folder exists.

### 10. Tests

- Unit tests of the catalogue, choices, load and migrations run on local D1, one emulator per test file, emptied between tests.
- `schema.test.ts` checks only SQL constraints: it runs the migration files on Node's built-in `node:sqlite`, which has the same synchronous calls. This keeps it fast and drops `better-sqlite3`.
- Each e2e server gets its own `D1_STATE_PATH`. Tests that opened the SQLite file check the pages or read D1 through the helper.

### 11. Dependencies (all for development; none runs in the browser)

| Package | Why |
|---|---|
| `@sveltejs/adapter-cloudflare` | Builds the Worker; replaces `adapter-node` |
| `wrangler` | Gives the scripts and tests a local D1. Already a dependency of the adapter, declared because we import it |
| `@cloudflare/config` | Helpers for `cloudflare.config.ts`, same reason |
| `@cloudflare/workers-types` | The D1 types |

`drizzle-orm` stays and is now bundled in the Worker.

## Risks / Trade-offs

- [The preview serves Cloudflare's local explorer, under `/cdn-cgi/`, which can query the local database] → The server listens on loopback by default; the README warns about `HOST`. It is a local tool, not part of the Worker.
- [Several previews starting at once compete for the debug port 9229; one start logged `EADDRINUSE`] → If the e2e run is unstable, start those servers one after the other.
- [Adapter 10 and its configuration format are recent] → `package-lock.json` pins the versions; the configuration is one small file.
- [A photo under Vite's 4 KB inline limit becomes a `data:` URL] → `read()` is documented to accept it; a test covers it, or the limit is set to 0.
- [The 10 ms of CPU cannot be measured locally] → The card index avoids per-recipe queries; `cloud-deploy` measures it online.

## Migration Plan

1. `npm ci`, then any of `npm start`, `npm run dev`, `npm run site`: it creates the local D1 and loads the content.
2. Going back is a git revert: the YAML files and `data/recipes.db` are untouched.
