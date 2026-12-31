## Context

`src/lib/server/db/tools-env.ts` is imported first by `vite.config.ts` and by every script that opens D1. It always moves Cloudflare's files into `.cache/` and stops if `~/.wrangler` exists. `browsers:install` and `test:browser` set `PLAYWRIGHT_BROWSERS_PATH` and `TMPDIR` inline in `package.json`, which cannot depend on a condition. `docs/agents/devices/shared.md`, "Caches", already describes the target behaviour.

## Goals / Non-Goals

**Goals:** standard locations by default; no change on a shared device, including the human's own terminal; one place that decides.

**Non-Goals:** see the proposal.

## Decisions

### One module decides the kind of device

A small module next to `tools-env.ts` answers "shared or dedicated?"; `tools-env.ts` is its only user. Order:

1. `RECIPES_DEVICE` of the environment, if not empty. The file is then not touched: agents in a worktree cannot read it, but have the variable.
2. `env.RECIPES_DEVICE` in `.claude/settings.local.json` of the project checkout.
3. Otherwise dedicated.

The only valid value is `shared`; absent means dedicated.

### A doubt stops the command

Dedicated is concluded only when the file does not exist, or is a JSON object with no `env.RECIPES_DEVICE`. These stop the command, with a message naming the file (or the variable) and what to do (fix it, or set `RECIPES_DEVICE=shared` in the environment):

- the file exists but cannot be read (any error other than "not found");
- it is not a JSON object, or `env` is present and not an object;
- the value, from either source, is not `shared` (e.g. `Shared`, or not a string).

Alternative: treat a doubt as shared. Rejected: it hides a broken file, and on a dedicated computer silently moves the files.

### Finding the project checkout

From the folder the command runs in (the project root, as for `.cache/` today): if `.git` is a folder, or absent, it is that folder; if it is a file (a worktree), follow its `gitdir` and that folder's `commondir`; the checkout holds the common `.git`. A `.git` that is a file and cannot be followed stops the command.

Files are read directly, without running `git`: nothing depends on `git` or on `GIT_DIR` set by hooks. No upward search: a copy of the project without `.git` (as in `tests/e2e/server.spec.ts`, inside `.cache/test/`) is its own checkout.

### What `tools-env.ts` sets

| Variable | Dedicated | Shared |
|---|---|---|
| `WRANGLER_SEND_METRICS`, `CLOUDFLARE_CF_FETCH_ENABLED` | `false` | `false` |
| `XDG_CONFIG_HOME`, `WRANGLER_LOG_PATH`, `WRANGLER_REGISTRY_PATH`, `WRANGLER_CACHE_DIR`, `TMPDIR` | untouched | in `.cache/`, as today |
| `PLAYWRIGHT_BROWSERS_PATH` | untouched | `.cache/ms-playwright` |

The `~/.wrangler` stop and the creation of `.cache/tmp` happen only when shared. `local-state.ts` does not change.

### Playwright's commands go through a wrapper

A new script in `scripts/` loads `tools-env.ts` and runs the command given as its arguments, with the same terminal and exit code. `browsers:install` and `test:browser` become `node scripts/<wrapper> playwright …`, keeping their Playwright arguments, so `-- --with-deps` and `-- <file>` still work. The wrapper is generic and does not name Playwright.

Alternatives: shell conditions in `package.json` cannot read the settings file; `playwright.config.ts` is not loaded by `playwright install`.

A consequence on a shared device: `browsers:install` now also stops if `~/.wrangler` exists.

### `.env.example`

Two parts. First, the lines `.env` applies: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `OWNER_EMAIL` (empty, as today). Second, read only from the environment, all commented out, with a note that in `.env` they have no effect: `D1_STATE_PATH` (`data/d1`), `CONTENT_PATH` (`tests/fixtures/content`), `PHOTOS_PATH` (`tests/fixtures/content/photos`), `npm_config_cache` (`.cache/npm`), `RECIPES_DEVICE` (not set; also from the settings file), `RECIPES_RUNTIME` (not set, i.e. `claude`; read by agents).

Checked: opening the local database leaves `CONTENT_PATH` and `D1_STATE_PATH` unset even with them in `.env`.

Left out, internal to tests, CI and deploy: `D1_DATABASE_ID`, `PRODUCTION_D1_DATABASE_ID`, `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `SITE_ENV`, `TEST_RUN_DIR`, `E2E_PORT`, `E2E_SESSION`, `GITHUB_ACTIONS`, `VITEST`.

### Tests never depend on the machine

CI has no `RECIPES_DEVICE`, this Mac has `shared`. Every test about locations sets the value (or its absence) and `HOME` itself, and uses throw-away project folders for the settings file, never the real one. The e2e "writes nothing in home and temporary folders" test sets `shared`.

## Risks / Trade-offs

- A clone on a shared computer with no settings file counts as dedicated → the README puts the choice before the first command that uses the tools; the "Fresh clone" manual step says the same.
- On a shared computer, `npx playwright …` or `npx cf …` run directly still use standard locations → unchanged from today.
