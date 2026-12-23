## 1. Backup

- [x] 1.1 Export of lists, ingredients and recipes (with `author`) to a folder, with tests: every field, same content after re-import, no account data
- [x] 1.2 Export of the photos in both formats, keeping unchanged twins, with tests (WebP, JPEG, transparency, unreadable photo)
- [x] 1.3 Publishing to the `backup` branch, with tests on a local bare repository: first run, no change, added and removed content, empty database, failures leave the remote unchanged
- [x] 1.4 `scripts/backup.ts`: check the settings, open the online database, export, publish; test the missing settings
- [x] 1.5 `.github/workflows/backup.yml` (weekly and manual, `ref: master`, `contents: write`, `npm ci --ignore-scripts`), with a test of the file as for the deploy workflow

## 2. Removal of the old commands

- [x] 2.1 `vite.config.ts` port 3000 for dev and preview; e2e `start` helper and Playwright `webServer` without `npm start`; move binding, port, migration and import-at-start tests as in the design
- [x] 2.2 Remove `start` from `package.json`
- [x] 2.3 Remove `site`: script, `scripts/site.ts`, `site-command.ts` and tests; keep the dev-server tests of `site-command.spec.ts`; update the browser test in `src/project.test.ts`
- [x] 2.4 Remove `content:add`: script, `scripts/add-content.ts`, its tests

## 3. Documentation

- [x] 3.1 `README.md` (run, variables), `docs/content.md`, `docs/conventions.md`, comments that name the removed commands
- [x] 3.2 `docs/manual-steps.md`: serve with `npm run build && npm run data:update && npx vite preview`, drop the site command, add the backup steps

## 4. Checks

- [ ] 4.1 Local checks, `npm run content:import` on a fresh database, and the e2e files changed
