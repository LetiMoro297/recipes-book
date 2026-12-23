## Context

The content lives in D1 (photos as base64: WebP from the first load, JPEG from the site). `deploy.yml` already reaches it from GitHub Actions with `openOnlineDb()`. `serialize.ts` writes recipe and ingredient YAML as the import reads it. `sharp` is a dev dependency. `npm start` is `data:update` plus `vite preview`, and the e2e tests are built on it.

## Goals / Non-Goals

**Goals:** a backup testable without Cloudflare or GitHub; no new dependency; removal without losing test coverage.

**Non-Goals:** restore; making the backup directly importable (the `author` field and `.jpg` photos are refused by the import).

## Decisions

- **Shape.** A module in `src/lib/server/backup/` with two parts: export (database → folder) and publish (folder → `backup` branch of a given repository). `scripts/backup.ts` opens the online database and calls them; it is not an npm script, like `update-online-db.ts`. Tests run the module on a local database and a local bare repository under `.cache/test/`.
- **Git in the script, not in YAML**, so the branch scenarios are tested. It works in a temporary worktree or clone of the checkout (credentials come from `actions/checkout`), commits as `github-actions[bot]` with a Conventional Commit message, and never force-pushes.
- **No hooks in the workflow.** It installs with `npm ci --ignore-scripts`: otherwise `prepare` installs the repository hooks, which would run on the backup commit and reformat or refuse it. Nothing needs install scripts (README: `npm ci` compiles nothing; the Generator checks that `sharp` and `wrangler` work this way). `--no-verify` is not used.
- **Reading.** Content tables in one `db.batch`, so rows are consistent; photos then one query per item, to keep responses small (content is never edited from the site). Only content tables are named in the code.
- **YAML.** Reuse `serialize.ts` for recipes and ingredients, adding `author`; lists are written in the form of the files in `content/`. Ordering is deterministic (positions, else id) so an unchanged database gives identical files.
- **Photos.** `sharp`, quality 90. If the stored file on the branch is unchanged and its converted twin exists, the twin is kept: a new `sharp` version does not rewrite every photo.
- **Order of work.** Export everything to a folder first, then touch git: any failure leaves the remote as it was.
- **Schedule.** Monday early morning UTC plus `workflow_dispatch`; `checkout` with `ref: master` so the code matches the online schema.
- **Local run.** `server.port: 3000` with `strictPort` in `vite.config.ts` (and the same port for preview), as Google knows `http://localhost:3000`. `HOST` and `PORT` go: Vite's `--host` and `--port` do the job.
- **E2E without `npm start`.** The `start` helper of `e2e/support.ts` and Playwright's `webServer` run `data:update` then `vite preview` with explicit `--host 127.0.0.1 --port --strictPort`; tests about dev behaviour (binding, taken port, failing migration, import at start) use `npm run dev`. The dev tests now in `site-command.spec.ts` move to their own file.

## Risks / Trade-offs

- Scheduled workflows of a public repository stop after 60 days without activity → documented; re-enable by hand.
- Backup history grows with photos → at this size (≤10 users) it stays far within GitHub's limits.
- A partly emptied database is mirrored → earlier commits keep the files.
- The workflow can only be tried once on `master` → logic covered by tests, plus a manual step.
