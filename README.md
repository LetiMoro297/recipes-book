# Ricettario collaborativo

## Description

A recipes book to share with friends and family: a web app (PWA) with an Italian interface that looks like a paper cookbook.
It runs on Cloudflare's free plan, published from `master`, with a staging site of invented data published from `develop` ([Publishing](docs/publishing.md)).
The whole site is closed: people sign in with Google, and only the owner and who has an invite can enter ([setup](docs/google-login.md)).
What each page does: `openspec/specs/`. Product decisions and their reasons: [`docs/adr/`](docs/adr/).

## Stack

- Node 26 (`.nvmrc`), npm
- SvelteKit 3 + Svelte 5 + TypeScript, built with `adapter-cloudflare` for Cloudflare Workers (`cloudflare.config.ts`)
- Cloudflare D1 (SQLite), emulated locally by `wrangler`, through Drizzle ORM, migrations with Drizzle Kit
- Published by GitHub Actions with Cloudflare's `cf` CLI
- PWA: web app manifest and icons
- ESLint, Prettier, `svelte-check`, Vitest (unit), Playwright (HTTP end-to-end tests and browser tests)

## Setup and run

1. Install and copy the configuration:
   ```sh
   nvm use                 # Node 26, from .nvmrc
   npm ci                  # also installs the git hooks
   cp .env.example .env    # then fill it in: docs/google-login.md
   ```
2. Say what kind of computer this is, **before the next step**:
   - **Shared** with other projects: in the project checkout, copy `.claude/settings.local.example.json` to
     `.claude/settings.local.json` and set `RECIPES_RUNTIME` in it.
   - **Dedicated** to this project: add `export npm_config_cache="$HOME/.npm"` to your shell profile.
3. Run:
   ```sh
   npm run dev             # applies the migrations, loads the content once, then serves http://localhost:3000
   ```

- **Git hooks**: `npm ci` sets them for all worktrees (`npm ci --ignore-scripts` does not); a new worktree needs `npm ci` too. `pre-commit` runs Prettier and ESLint on the staged files, `commit-msg` checks Conventional Commits; no type check, no tests. Never bypass them ([`AGENTS.md`](AGENTS.md)); [how to test them](docs/manual-steps.md#git-hooks).
- **Network**: `npm run dev` listens only on this computer, on port 3000, and fails if it is taken. **Open it to the network (`-- --host 0.0.0.0`) only on a network you trust**: `/cdn-cgi/` reads and changes the local database without a login.
- **Content**: loaded only into an empty database. To load it again, stop the server and delete `data/d1`: **everything in the local database is lost**, users and invites included.

### Configuration

[`.env.example`](.env.example) lists every setting. `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and `OWNER_EMAIL` (the
owner's Google account) come from the environment or `.env` (the environment wins); without all three nobody can sign
in. The others come from the environment only: in `.env` they have no effect.

| Variable           | Default                         | Meaning                                                                   |
| ------------------ | ------------------------------- | ------------------------------------------------------------------------- |
| `D1_STATE_PATH`    | `data/d1`                       | Folder of the local database (created if missing)                         |
| `CONTENT_PATH`     | `tests/fixtures/content`        | [Content files](docs/content.md) of the first load                        |
| `PHOTOS_PATH`      | `tests/fixtures/content/photos` | Photos of the first load                                                  |
| `npm_config_cache` | `.cache/npm` (`.npmrc`)         | Cache of npm                                                              |
| `RECIPES_DEVICE`   | not set                         | `shared`, or not set on a dedicated computer. Any other value is an error |
| `RECIPES_RUNTIME`  | not set (`claude`)              | Where the agents run: `claude` (Claude Code in a terminal) or `bb`        |

The project's commands also take `RECIPES_DEVICE` from the project checkout's `.claude/settings.local.json`, when the
environment has none.

Agents in a terminal need Claude Code 2.1.277 or later and `jq`.

**From dedicated to shared**: remove the `npm_config_cache` line from the shell profile, open a new terminal, and copy
the settings template as in [Setup and run](#setup-and-run).

Telemetry of Cloudflare's tools is off and the local database is in the repository everywhere. **Only with `shared`**
is nothing written outside the repository: caches, and the settings, logs and temporary files of Cloudflare's tools and
Playwright, live in `.cache/`, and the commands stop if `~/.wrangler` exists. On a dedicated computer they use their
standard locations. Commands run directly (`npx playwright`, `npx cf`) use the standard locations on both.

Entries of the settings template:

- `env.RECIPES_RUNTIME`, `env.RECIPES_DEVICE`: as above, for the agents and the commands.
- `env.npm_config_cache`: keeps the agents' npm cache in the repository.
- `permissions.blockReadsOutsideWorkingDirectories`, `permissions.blockWritesOutsideWorkingDirectories`: agents cannot
  read or write outside the working directories.

### Commands

| Command                                                    | What it does                                          |
| ---------------------------------------------------------- | ----------------------------------------------------- |
| `npm run build && npm run data:update && npx vite preview` | Production build in the Workers runtime, same address |
| `npm run db:generate`                                      | Migration after a change of the schema                |
| `npm run db:migrate`                                       | Applies the migrations only                           |
| `npm run browsers:install`, then `npm run test:browser`    | [Browser tests](docs/conventions.md#project-checks)   |

## Documentation

- [Conventions and checks](docs/conventions.md): coding conventions, images, PR template, project checks and CI
- [Sign-in with Google](docs/google-login.md): the Google client and the access
- [Content](docs/content.md): the database, the YAML files, photos, adding, backup
- [Publishing](docs/publishing.md): publishing, staging, first backup, going back
- [Manual steps](docs/manual-steps.md): checks by hand in the browser and in the repository
