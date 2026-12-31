## Why

Every command keeps Playwright's and Cloudflare's files in `.cache/`, a rule needed only on a computer shared with other projects. On a computer dedicated to this project the tools should use their standard locations. On the shared one the human's own terminal, which has no `RECIPES_DEVICE`, must stay just as safe. The setup of the two kinds of computer and the list of the configuration are also not written down in one place.

## What Changes

- **BREAKING** (developer setup): by default Playwright and Cloudflare's tools use their standard locations; `~/.wrangler` no longer stops the commands.
- With `RECIPES_DEVICE=shared` everything stays as today: `.cache/`, and the stop if `~/.wrangler` exists.
- The scripts take `RECIPES_DEVICE` from the environment, else from `env.RECIPES_DEVICE` of the project checkout's `.claude/settings.local.json`, also from a worktree. An unreadable or invalid file, or an unknown value, stops the command.
- Telemetry and the metadata download stay off everywhere; the local database stays in `data/`; `.npmrc` does not change.
- `.claude/worktrees/` is ignored like `.worktrees/`.
- `.env.example` lists all the configuration a person can customise, saying which lines `.env` really applies.
- `README.md`: ordered setup, the two variables, Claude Code requirements, moving from dedicated to shared.
- `docs/conventions.md`: whoever adds a customisable configuration updates `.env.example` and the README in the same change; the macOS notes about browsers go (they are in `docs/agents/devices/shared.md`). `docs/manual-steps.md`: checks aligned.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `dev-environment`: kind of device, where the tools keep their files, ignored worktrees, documented configuration.
- `browser-tests`: browsers inside the repository only on a shared device.
- `ci-checks`: browsers installed where the runner keeps them.

## Impact

- `src/lib/server/db/tools-env.ts` and its tests; `package.json` (`browsers:install`, `test:browser`); one new script.
- `src/project.test.ts`, `tests/e2e/server.spec.ts`.
- `.gitignore`, `eslint.config.js`, `vite.config.ts`, `tsconfig.json`, `.env.example`, `README.md`, `docs/conventions.md`, `docs/manual-steps.md`.
- CI, staging, deploy and backup: no workflow change; none names or caches `.cache/`. Their runners have no setting, so the tools use the standard locations.
- No new dependency.

## Out of scope

- `.claude/`, `AGENTS.md`, `docs/git.md`, `docs/agents/`, `.npmrc`, global files and shell profiles.
- Loading `.env` in scripts that do not read it today.
- Other tools' global files (e.g. the OpenSpec CLI's).
- Moving data already in `.cache/`.

## Dependencies

None.
