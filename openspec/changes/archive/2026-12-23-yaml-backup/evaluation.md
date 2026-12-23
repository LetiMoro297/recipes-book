## Iteration 1 — 2026-12-23 — FAIL

The backup and the removals behave as specified, and all checks pass. The two blocking findings are about missing documentation tests and two comments that are now false.

### Alignment
The proposal, delta specs, design, tasks and ADR 0007 agree with each other. Every main-spec mention of the removed commands, `HOST` or `PORT` is covered by a delta. `openspec validate --strict` passes. Two stale headings are listed in the notes.

### Checks run
| Command | Result |
|---|---|
| `openspec validate yaml-backup --strict` | valid |
| `npm run lint` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npx prettier --check .` | pass |
| `npm run test:unit` (in the sandbox) | 840 passed, 4 failed: the sandbox blocks `git init` from writing `.git/config` |
| `npm run test:unit -- backup` (outside the sandbox) | 12/12 |
| `npm run test:e2e` (whole suite, because `e2e/support.ts` changed) | 111/111 |
| `npm run test:e2e -- server.spec -g loopback`, LAN address allowed | 1/1 (in the sandbox the LAN check would pass without proving anything) |
| Round trip on the repository content: export, then import into an empty database | 4 recipes and 17 ingredients, no differing row (photos and `author` aside) |
| Second export of the same database | 45 files, none differing |
| `git status --porcelain` afterwards | clean |

### Completeness
Tasks: 12/12. Requirements: 21/21 implemented. The 8 removals are done.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Backup schedule | Triggers; Missing settings | yes | `backup.yml:4-15,28`, `scripts/backup.ts:7-13`; `backup.test.ts:361,380` |
| Exported content | Every field; Same content | yes | `export.ts:73-147`; `backup.test.ts:104,158` |
| Photos in both formats | WebP and JPEG | yes | `export.ts:47-67`; `backup.test.ts:179` |
| Nothing about accounts | Database with users | yes | `export.ts:12-31`; `backup.test.ts:325` |
| Backup branch | First run; Nothing changed; Added and removed | yes | `publish.ts:38-60`; `backup.test.ts:251,276` |
| Failed backup | Empty database; Broken photo | yes | `export.ts:90,164`; `backup.test.ts:216,297` |
| Leaves the database | Read only | yes | `backup.test.ts:325,375` |
| Backup documented | Manual step | yes, **no test** | `docs/content.md` "Backup", `docs/manual-steps.md` "Backup", `README.md` |
| Local run | Address; Removed commands | yes | `vite.config.ts:7-12`; `server.spec.ts:39`, `project.test.ts:107` |
| Loopback-only | Default; Explicit host; Port in use | yes | `server.spec.ts:39,71,85` |
| Production build | Build and start; Same pages; Unknown route; Nothing published | yes | `server.spec.ts:51`, rest of the e2e suite |
| Import at start | Valid; Invalid; Missing folder; Loaded database | yes | `server.spec.ts:109,134` |
| Data update before serving | Out-of-date database; Invalid content | yes | `dev.spec.ts:23,38`, `server.spec.ts:109` |
| Migrations at start | New database; Failing migration | yes | `dev.spec.ts:23`, `server.spec.ts:98` |
| Online database | Run without settings; Local commands unchanged | yes | existing tests, pass |
| Restart (content-add-save) | No file written; Documented; Restart | yes | `add-wizard.spec.ts:153,260` |
| No browser downloaded | Browsers | yes | `project.test.ts:99` |
| README contents | Sections; Moved; Commands work; CI documented | yes | `project.test.ts:37-95` |
| README contents | Run commands documented | yes, **no test** | `README.md:66-112`, `docs/manual-steps.md` "Repository" |
| README hooks and manual steps | Hooks documented | yes | `project.test.ts:77-89` |
| Cloudflare tools inside the repository | Settings; Nothing written; Home folder | yes | `server.spec.ts:155`, existing unit tests |
| End-to-end test setup | E2E without browsers | yes | full e2e run |

### Quality
The module split, git handling, workflow and reading of the database follow `design.md`. No dependency was added and nothing is outside the scope. I found no dead code.

### Blocking findings
1. [behaviour] `openspec/changes/yaml-backup/specs/yaml-backup/spec.md:79` and `specs/dev-environment/spec.md:29`: two documentation scenarios have no automated test.
   - **What happens:** "Backup documented / Manual step" and "Run commands documented" are new or rewritten. No test reads the "Backup" sections, or checks that the docs no longer mention `npm start`, `npm run site` or `npm run content:add`.
   - **What is expected:** every scenario covered by a test, as `src/deploy.test.ts:110` already does for the "Publishing online" steps.
   - **How to reproduce:** `grep -rnE "manual-steps|docs/content\.md|README\.md" src e2e --include=*.test.ts --include=*.spec.ts` shows none of these assertions.
2. [quality] `src/lib/server/db/local.ts:43` and `src/lib/server/db/local-state.ts:5`: two comments are now false.
   - **What happens:** they say `openOnlineDb` is "For the deploy only" and that only the deploy sets `D1_DATABASE_ID`. The backup now does both (`scripts/backup.ts:15`, `.github/workflows/backup.yml:38`). These comments tell a reader who may touch the production database.
   - **What is expected:** both name the backup too, as `docs/conventions.md` now does (`AGENTS.md`, "Documentation": keep it up to date).
   - **How to reproduce:** `grep -rniE "for the deploy|only the deploy" src`.

### Non-blocking notes
- `publish.ts:64`: `git worktree prune` also drops the records of any other missing worktree in the repository. `git worktree remove --force` on its own worktree is narrower. It has no effect on a CI runner.
- `export.ts:57`: a stored JPEG with an EXIF rotation would give a `.webp` with width and height swapped compared with the stored raw pixels. It would display the same. I did not check whether such a photo can be stored.
- `export.ts:113`: `as never` hides the type of `origin`.
- `specs/dev-environment/spec.md:6`: the scenario is still called "Browsers only from the site command".
- `specs/cloud-deploy/spec.md`: the requirement is still titled "Online database only from the deploy", although the backup reads it too.
- `docs/content.md:68`: two lines were joined into one much longer than its neighbours.
- `docs/roadmap.md:12` still lists `content:import` among the commands this change removes. The proposal defers it, so the Orchestrator may want to update the row.
- The backup workflow itself can only be tried on `master`, through the manual step.

Temporary files: none left

## Iteration 2 — 2026-12-23 — PASS

### Alignment
- The proposal, design, tasks, delta specs and ADR 0007 agree with each other.
- Every mention of `npm start`, `npm run site`, `content:add`, `HOST` and `PORT` in the main specs is covered by a MODIFIED or REMOVED delta.
- The modified requirements I compared keep all their scenarios, and nothing is duplicated or contradicted.

### Checks run
| Command | Result |
|---|---|
| `openspec validate yaml-backup --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 846/846 pass outside the sandbox. Inside it, 4 failed because the sandbox refused `git init` writing `.git/config`. |
| `npm run test:e2e -- server.spec.ts dev.spec.ts add-wizard.spec.ts` | 25/25 pass |
| `server.spec.ts -g "on loopback only"`, outside the sandbox | pass. Inside, the sandbox blocked the LAN address, so that assertion proved nothing. |
| YAML round trip of 60,000 random strings (control characters, line separators, indicators) | 0 mismatches |

`git status --porcelain` is empty after the runs.

### Completeness
Tasks: 12/12. Requirements: 29/29 (21 added or modified implemented, 8 removals done).

### Scenarios
Test files: `B` = `src/lib/server/backup/backup.test.ts`, `P` = `src/project.test.ts`.

| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Backup schedule | Triggers | yes | `.github/workflows/backup.yml:4-32`; `B:380` |
| | Missing settings | yes | `scripts/backup.ts:7-13`; `B:361` |
| Exported content | Every field | yes | `export.ts:96-147`; `B:104` |
| | Same content | yes | `serialize.ts:22-52`; `B:158` |
| Photos in both formats | WebP and JPEG | yes | `export.ts:47-67`; `B:179`, `B:203` |
| Nothing about accounts | Database with users | yes | `export.ts:12-31`; `B:325` |
| Backup branch | First run | yes | `publish.ts:38-60`; `B:251` |
| | Nothing changed | yes | `publish.ts:51`; `B:251` |
| | Added and removed | yes | `publish.ts:46-49`; `B:276` |
| Failed backup | Empty database | yes | `export.ts:90`; `B:297` |
| | Broken photo | yes | `export.ts:164-168`; `B:216`, `B:297` |
| Leaves the database as it is | Read only | yes | selects only; `B:325`, `B:375` |
| Backup documented | Manual step | yes | `docs/content.md` "Backup", `docs/manual-steps.md` "Backup", `README.md`; `P` |
| Local run | Address | yes | `vite.config.ts:8-12`; `e2e/server.spec.ts:39` |
| | Removed commands | yes | `package.json`; `P:107` |
| Loopback only | Default binding, explicit host, port in use | yes | `e2e/server.spec.ts:39`, `:71`, `:85` |
| Production build | Build and start | yes | `e2e/server.spec.ts:51` |
| | Same pages, unknown route, nothing published | yes | requirement behaviour unchanged; unit tests pass. The e2e files covering the first two were not rerun. |
| Migrations at start | New database, failing migration | yes | `e2e/dev.spec.ts:23`, `e2e/server.spec.ts:98` |
| Import at start | Valid, invalid, missing, loaded | yes | `e2e/server.spec.ts:109`, `:134` |
| Data update before serving | Out-of-date database, invalid content | yes | `e2e/dev.spec.ts:23`, `:38` |
| Content files untouched | No file written, restart | yes | `e2e/add-wizard.spec.ts:153`, `:260` |
| | Documented | yes | `docs/content.md` |
| Online database | Run without settings, local commands unchanged | yes | code paths unchanged apart from comments; unit tests pass |
| E2E setup | Without browsers | yes | `playwright.config.ts:32`; the files run used no browser |
| No browser downloaded | Scripts read | yes | `P:99` |
| README contents, hooks and manual steps | all | yes | `README.md`, `docs/`; `P` |
| Cloudflare tools inside the repository | Nothing written outside | yes | `e2e/server.spec.ts:155` |
| | Settings applied, tools' home folder | yes | unchanged; unit tests pass |

### Quality
- The code follows `design.md`: export and publish are separate, content tables are read in one batch, there is no force push and no npm script, and no dependency was added.
- The removed commands leave no dead code or stale references in `src/`, `e2e/` or `scripts/`.
- The dev-server tests survived the removal of `site-command.spec.ts`.

### Blocking findings
None.

### Non-blocking notes
1. `openspec/changes/yaml-backup/specs/dev-environment/spec.md:6`: the scenario is still named "Browsers only from the site command", but that command is removed.
2. `docs/roadmap.md:12` still says this change removes `content:import`, while the proposal leaves it out of scope. The Orchestrator should update the row.
3. The workflow can only be tried on `master`. I did not check that `wrangler` and `sharp` work after `npm ci --ignore-scripts`, which needs a fresh install. The first manual run will show it.
4. `src/lib/server/backup/export.ts:113`: `r.country as never` hides the type of the origin codes; a cast to the real type would be clearer.
5. `docs/manual-steps.md` is 217 lines, while the main `dev-environment` spec says about 140. It was already far over before this change.

Temporary files: none left
