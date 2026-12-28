# Conventions and checks

## Coding conventions

- TypeScript in strict mode; no `any` without a justifying comment.
- Svelte 5 runes syntax; no legacy `$:` or stores in new code unless a library requires them.
- Server-only code (database, file access, secrets) lives in `src/lib/server/` or in `*.server.ts`
  files (e.g. `+page.server.ts`); client code never imports it. Types and pure functions shared by
  server and client live in `src/lib/`, outside `server/`.
- Schema changes only through the Drizzle schema plus a generated migration (`npm run db:generate`);
  never edit an applied migration, never change the database by hand.
- A migration must not rebuild (drop and recreate) a table that other tables reference: D1 ignores
  `PRAGMA foreign_keys=OFF`, so online it could delete or refuse the rows that point to it.
- The site gets the database from `getDb()` (`src/lib/server/db/site.ts`); scripts and unit tests from
  `openLocalDb()` (`src/lib/server/db/local.ts`), which they must close.
- The site is closed by default: `src/hooks.server.ts` sends visitors to `/accesso` from every route not in its
  short list, so a new route needs nothing. Pages, and each action, reserved to the owner call `requireOwner()`;
  every load and action under `/aggiungi` calls `requireCanAdd()`, and under `/modifica` `requireCanEdit()`.
- D1 limits: at most 5 calls per page (one `batch()` is one call; reading the session is one) and 100 parameters per statement. In a
  `batch()`, two selected columns with the same name need an alias.
- Pages load only the site's own resources: the browser blocks anything else. The content security policy is the
  `csp` option in `vite.config.ts`.
- Unit tests next to the code as `*.test.ts`; e2e tests in `tests/e2e/`.
- Formatting and lint rules are enforced by the checks, not by review.
- Every tool that scans the project must ignore `.worktrees/` (session and change worktrees live there, and it is git-ignored).
- Commits: Conventional Commits (see `docs/git.md`), checked by the `commit-msg` hook (see [Setup and run](../README.md#setup-and-run)).
- Pull requests `develop` → `master` use the description template `.github/pull_request_template.md`, drafted with `/pr-description` after `git fetch origin`.

## Images

- **App icons** (the chest): drawn in `scripts/app-icon.svg`; `npm run icons:render` rewrites the three PNG files in
  `static/icons/` from it. The maskable chest must stay inside the central circle of 80% of the side.
- **Home box**: three layers (box, closed lid, open lid; 1200 × 900, transparent, 8-bit palette) in
  `src/lib/assets/home/`, following the geometry in `src/lib/home-box.ts`. To redraw: keep the uncompressed originals
  outside `src/` (e.g. `.cache/home-box/original/`, git-ignored), then run `npm run home-box:compress -- <folder>`
  (`--lossless` keeps every colour). Always compress from the originals, never twice.

## Deploy

`.github/workflows/deploy.yml` publishes the site on every push to `master`; its settings are GitHub secrets
([Publishing online](publishing.md#publishing-online)). It runs no checks: the pull request's CI did. Only it
changes the production database (`scripts/update-online-db.ts`); the weekly [backup](content.md#backup)
(`.github/workflows/backup.yml`, `scripts/backup.ts`) only reads it.

`.github/workflows/staging.yml` publishes the [staging site](publishing.md#staging-site) on every push to
`develop`, only if the project checks pass. It has its own Worker and database (`SITE_ENV=staging`), which only it
changes (`scripts/update-staging-db.ts`). Its check steps copy CI's: change them together.

## Project checks

CI (`.github/workflows/ci.yml`) runs on every PR to `master`; the [staging workflow](#deploy) runs the checks
below on every push to `develop`. CI runs all of them, plus
`npx openspec validate --all --strict` and commitlint on the PR commits (same rules as the `commit-msg`
hook). A failure of any of them fails the PR. It also runs `npm audit`, which only warns. The checks agents
run locally: [`AGENTS.md`](../AGENTS.md), "Checks". Each exits non-zero on failure.

| Check            | Command                |
| ---------------- | ---------------------- |
| Lint (ESLint)    | `npm run lint`         |
| Formatting       | `npm run format:check` |
| Types            | `npm run check`        |
| Unit tests       | `npm run test:unit`    |
| End-to-end tests | `npm run test:e2e`     |
| Browser tests    | `npm run test:browser` |

`npm run format` rewrites files with Prettier. The e2e tests build and start the production app on a
free port, picked at every run, with a throw-away database (`data/e2e-d1`), send HTTP requests and spawn
servers (`vite preview`, `npm run dev`); they need no browser. They cannot use Google: `signIn()` in `tests/e2e/support.ts` puts a user and a
session in the database; `request` and the `get` of `serve()` already send one. The configuration is fake, set in `playwright.config.ts`. They run one at a time: servers that start together clash on the debug port.
The test of the default address is skipped while port 3000 is taken.
When an agent runs `npm run test:e2e -- tests/e2e/server.spec.ts`, a `deny network-outbound` sandbox warning
is expected (the test tries the machine's network address): do not rerun it outside the sandbox.

The browser tests (`tests/e2e/browser/`) drive Chromium and WebKit, each at 360 and 1280 px, on a production build with
the throw-away database, signed in the same way. **CI runs them**, in the `checks` job of CI and staging, which first
installs the browsers and their system libraries. Locally they run only outside the agents' sandbox: by the human in a
normal terminal, or by an agent only when the human asks, each time (macOS may write under `~/Library`). Agents do not run
them on their own: in their sandbox no browser starts. Chromium exits with
`bootstrap_check_in … MachPortRendezvousServer …: Permission denied (1100)`; WebKit hangs until the launch timeout, with
`Connection Invalid error for service com.apple.hiservices-xpcservice`. Without a run, an agent checks a change to these
tests by lint, formatting, types and reading it. To run them: `npm run browsers:install` (into `.cache/`), then
`npm run test:browser`, or one file with `npm run test:browser -- tests/e2e/browser/<file>`.

On GitHub only (`GITHUB_ACTIONS=true`), a failed browser test is retried up to 2 times. One that passes on a retry is
listed as flaky and the run succeeds. The trace of every failed attempt is uploaded as the run's artifact
`browser-traces-<attempt>`: download it, unzip it and open a `trace.zip` at <https://trace.playwright.dev>.

Dependabot: the human enables the alerts in the repository's GitHub settings (Settings → Code security →
Dependabot alerts). There is no `.github/dependabot.yml` and no update PRs.
