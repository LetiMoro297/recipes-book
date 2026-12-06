# Evaluation: bootstrap-project

## Iteration 1 — 2026-12-06 — PASS

### Alignment
- The proposal, design, tasks and the five delta specs agree with each other. There are no main specs yet, so nothing contradicts or duplicates an existing requirement.
- ADR `0001` matches the proposal, the `app-runtime` loopback rule and the PWA scope.
- `openspec validate bootstrap-project --strict` reports the change as valid.

### Checks run
| Command | Result |
|---|---|
| `openspec validate bootstrap-project --strict` | valid |
| `npm run lint` | exit 0 |
| `npm run format:check` | exit 0 |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 10/10 passed |
| `npm run test:e2e` | 10/10 passed, with no browser installed or launched |
| `git status --porcelain` after all of the above | empty |
| `data/recipes.db` after the unit and e2e runs | not created; only `data/e2e.db` exists |
| Throw-away `.worktrees/other/` with bad TypeScript, a failing test and a stray `.svelte.ts` file | lint, format, check and unit all still pass; the copy was removed afterwards |
| Temporary `src/tmp-bad.ts`, removed afterwards: an `any` for lint, a type error for check | lint and check exit non-zero |
| Same file, unformatted, for `format:check` | reports the file and exits non-zero |
| `npm config get cache` | `<repo>/.cache/npm` |
| `npm config get devdir` | `.cache/node-gyp` |

I did not do a fresh-clone `npm ci`, because it needs the network. The scripts, lockfile and README commands are consistent with each other.

### Completeness
Tasks: 22/22 are ticked and match what is in the repository. Requirements: 13/13 are implemented, in 5 capabilities.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| app-runtime | Build and start | yes | `e2e/home.spec.ts`, using `playwright.config.ts` webServer |
| app-runtime | Unknown route | yes | `e2e/home.spec.ts` (404) |
| app-runtime | Default binding | yes | `e2e/server.spec.ts:54` |
| app-runtime | Explicit host | yes | `e2e/server.spec.ts:65` checks the printed `http://0.0.0.0:<port>`, with no inbound connection |
| app-runtime | Anonymous access | yes | `e2e/home.spec.ts` |
| database | Default location | yes | `index.test.ts` checks the default and `git check-ignore`; README manual step |
| database | Custom location | yes | `index.test.ts` (nested directory); `e2e/server.spec.ts:80` |
| database | Foreign keys | yes | `index.test.ts` (`foreign_keys` pragma is 1) |
| database | Not reachable from the browser | yes | `e2e/bundle.spec.ts` |
| database | Apply on a new database | yes | `migrate.test.ts`; `e2e/server.spec.ts:80` |
| database | Idempotent | yes | `migrate.test.ts` |
| database | Generate from a schema change | yes | `migrate.test.ts` (drizzle-kit into a temporary directory, then apply) |
| database | Start on a new database | yes | `e2e/server.spec.ts:80` |
| database | Failing migration | yes | `e2e/server.spec.ts:92` (non-zero exit, nothing listening) |
| pwa-shell | Manifest linked and served | yes | `e2e/pwa.spec.ts:3` |
| pwa-shell | Icons reachable | yes | `e2e/pwa.spec.ts:21` (PNG header size) |
| pwa-shell | Worker script served | yes | `e2e/pwa.spec.ts:33` |
| pwa-shell | Registered and active (manual) | yes | README "Service worker" |
| pwa-shell | No interference (manual) | yes | README "Service worker" |
| pwa-shell | Installability (manual) | yes | README "Install as a PWA" |
| dev-environment | Pin files agree | yes | `src/project.test.ts` |
| dev-environment | Other Node versions refused | yes | `src/project.test.ts` (`engine-strict`) |
| dev-environment | Caches inside the repository | yes | `src/project.test.ts`; README manual step; command output above |
| dev-environment | Ignored paths | yes | `git status` is empty after build and checks |
| dev-environment | Other worktrees not scanned | yes | verified by hand above; ignore lists in `eslint.config.js`, `.prettierignore`, `vite.config.ts` and `tsconfig.json` |
| dev-environment | README sections | yes, with a note | `src/project.test.ts` covers 5 headings; see the notes |
| dev-environment | Documented commands work | partly verified | each command was run separately; no fresh clone |
| project-checks | All checks pass | yes | the runs above |
| project-checks | Violations detected | yes | verified by hand above |
| project-checks | Unit suite | yes | `index.test.ts` and `migrate.test.ts`; `data/recipes.db` untouched |
| project-checks | E2E without browsers | yes | e2e run above |
| project-checks | Coverage | yes | this table; every scenario maps to a test, a check or a manual README step |

### Quality
- The code follows `design.md` D1–D12. The only runtime dependencies are `drizzle-orm` and `better-sqlite3`.
- The database modules use relative `.ts` imports as designed. `npm start` is `npm run db:migrate && HOST=${HOST:-127.0.0.1} node build`. The Playwright config has no browser projects.
- The service worker is the stub from the spec: `skipWaiting` and `clients.claim`, with no fetch handler.
- There is no dead code or scaffold leftover in the diff.

### Blocking findings
None.

### Non-blocking notes
1. `README.md:41-42` says `npm ci` compiles `better-sqlite3` from source and that node-gyp headers go to `node_modules/better-sqlite3/.cache/node-gyp`. That is inaccurate. `better-sqlite3` 13.2.0 ships prebuilds (`node_modules/better-sqlite3/prebuilds/darwin-arm64.node`), has `gypfile: false` and no install script, and no `build/` or `.cache` directory exists there. The README should say that prebuilt binaries are used and that node-gyp is only a fallback.
2. `.npmrc:2` `devdir=.cache/node-gyp` is not a config npm 11 knows, so every npm command prints `npm warn Unknown project config "devdir". This will stop working in the next major version of npm.` The setting is not enforceable with the current npm. It also prints as a relative path, not `<repo>/.cache/...`. The scenario still holds, because the path is under `.cache/` and nothing is compiled, but D8's "committed mechanism" is only nominal. Consider recording this as a known limit, or replacing it with something npm supports.
3. `README.md` has no heading for the description. The opening paragraph serves as it, but the spec scenario says "sections for description, stack, …", and `src/project.test.ts` checks only 5 headings.
4. `tsconfig.json` excludes `src/service-worker.ts` from type checking, so `svelte-check` never checks the worker.
5. `@types/better-sqlite3@^9.6.0` is for an older major than the `better-sqlite3@^13` runtime. Type checking passes today, but the types may drift from the real API.

## Iteration 2 — 2026-12-06 — FAIL

### Alignment
Proposal, delta specs, design and tasks agree with each other and with ADR 0001. There are no main specs yet, so no delta spec can contradict or duplicate one.

### Checks run
| Command | Result |
|---|---|
| `openspec validate bootstrap-project --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | pass (797 files, 0 errors) |
| `npm run test:unit` | pass (3 files, 10 tests) |
| `npm run test:e2e` | pass (10 tests, no browser) |
| `git status --porcelain` after all checks | empty |
| `data/` after unit and e2e | contains only `e2e.db`, so `data/recipes.db` untouched |
| Copy of the project in `.worktrees/other/` with a lint error, an unformatted file, a type error and failing unit and e2e tests | lint, format:check, check and test:unit all still pass, `git status` clean |
| Temporary `src/bad.ts` with a lint error, formatting problem and type error | `lint`, `format:check` and `check` each exit 1, as the spec requires; file removed afterwards |

I did not run the fresh-clone check or the e2e suite against the `.worktrees/` copy.

### Completeness
Tasks: 25/25. Requirements: 14/14 implemented, apart from the coverage gap in finding 1.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Production build served | Build and start | yes | `e2e/home.spec.ts:3`, `package.json:12` |
| Production build served | Unknown route | yes | `e2e/home.spec.ts:9` |
| Loopback-only | Default binding | yes | `e2e/server.spec.ts:54` (`start` removes `HOST` from the env) |
| Loopback-only | Explicit host | yes | `e2e/server.spec.ts:65` (checks the listening address printed at start-up) |
| No login | Anonymous access | yes | `e2e/home.spec.ts:3` (`maxRedirects: 0`) |
| SQLite file | Default location | yes | `src/lib/server/db/index.test.ts:26` (default path, `git check-ignore`) and the README manual step |
| SQLite file | Custom location | yes | `index.test.ts:12`, `e2e/server.spec.ts:80` |
| SQLite file | Foreign keys enforced | yes | `index.test.ts:18`, `index.ts:14` |
| SQLite file | Not reachable from the browser | yes | `e2e/bundle.spec.ts:4` |
| Migrations | Apply on a new database | yes | `migrate.test.ts:16`, `scripts/migrate.ts` |
| Migrations | Apply is idempotent | yes | `migrate.test.ts:22` |
| Migrations | Generate from a schema change | yes | `migrate.test.ts:29` (calls `drizzle-kit generate` directly, not the `db:generate` script) |
| Migrations at start | Start on a new database | yes | `e2e/server.spec.ts:80` |
| Migrations at start | Failing migration | yes | `e2e/server.spec.ts:92` (a corrupt DB file makes the start fail) |
| Manifest | Manifest linked and served | yes | `e2e/pwa.spec.ts:3` |
| Manifest | Icons reachable | yes | `e2e/pwa.spec.ts:21` (real PNG size read from the header) |
| Service worker | Worker script served | yes | `e2e/pwa.spec.ts:33` |
| Service worker | Registered and active, and No interference (manual) | yes | README "Service worker", `src/service-worker.ts` (no `fetch` handler, no cache); `serviceWorker` is present in the production client chunk |
| Installable | Installability check (manual) | yes | README "Install as a PWA" |
| Node pinned | Pin files agree, Other versions refused | yes | `src/project.test.ts:6` |
| Nothing outside the repo | Caches inside the repository | yes | `.npmrc`; `npm config get cache` prints `<repo>/.cache/npm`; README manual step |
| Nothing outside the repo | Ignored paths | partial | `git status` is empty after all checks, but no test or README step records it |
| Nothing outside the repo | Other worktrees are not scanned | **no mapping** | See finding 1 |
| README documents | README sections | yes | `src/project.test.ts:24` |
| README documents | Documented commands work | no mapping | See finding 1 |
| Check commands | All checks pass | yes | the five commands above |
| Check commands | Violations are detected | **no mapping** | See finding 1 |
| Unit tests | Unit suite | yes | `index.test.ts`, `migrate.test.ts`; `data/recipes.db` absent |
| E2E tests | E2E without browsers | yes | `playwright.config.ts` (no browser projects); suite passes with no browser installed |

### Quality
- The code follows `design.md`: module layout (D2), `createDb` and `runMigrations` taking a path, the `SELECT 1;` initial migration, `start` with `HOST=${HOST:-127.0.0.1}`, and only `drizzle-orm` and `better-sqlite3` as runtime dependencies.
- It is small, readable and idiomatic, with no dead code and nothing outside the scope. The scaffold demo content is gone.
- The e2e `start` helper stops the whole process group, so no stray servers are left behind.

### Blocking findings
1. [spec] `src/project.test.ts`, `README.md` (project-checks, "Spec scenarios covered by tests") — at least three automatable or documentable scenarios have no automated test, project check command or explicit README manual step:
   - **"Other worktrees are not scanned"**: the only automated assertion about `.worktrees/` is that `.gitignore` lists it (`src/project.test.ts:19`). Nothing checks the ignore lists of ESLint (`eslint.config.js:17`), Prettier (`.prettierignore:8`), Vitest (`vite.config.ts:10`) or `svelte-check` (`tsconfig.json:7`). The README only states the convention (`README.md:28`). Today the behaviour is correct (I reproduced it), but removing any of those entries would pass every check.
   - **"Violations are detected"**: no test and no README step show that `lint`, `format:check` and `check` fail on a bad file. `grep -n "violation\|porcelain" README.md src/project.test.ts e2e/*.ts` finds nothing.
   - **"Documented commands work"** (fresh clone) and **"Ignored paths"** (`git status` empty after the checks): neither has a README manual step or a test.
   - Expected: each scenario maps to a test, a check command, or an explicit README manual step. Task 25 is ticked, but the mapping is incomplete.
   - Reproduce: `grep -rn "worktrees" README.md src e2e vite.config.ts tsconfig.json .prettierignore eslint.config.js` shows no check that the tool ignore lists contain `.worktrees/`.
   - Smallest fix: extend `src/project.test.ts` to assert `.worktrees/` is listed in `eslint.config.js`, `.prettierignore`, `vite.config.ts` and `tsconfig.json`. Add README manual steps for the violations check, the fresh-clone check, and "`git status` is empty after build and checks".

### Non-blocking notes
- `.npmrc` sets `devdir=.cache/node-gyp`, but npm 11 reports it as an unknown config on every command: `npm warn Unknown project config "devdir"`. `npm config get devdir` does print `.cache/node-gyp`, so the spec scenario is met literally. The setting is probably a no-op for node-gyp, and the README says the headers actually go to `node_modules/better-sqlite3/.cache/node-gyp`. I could not confirm that: the directory does not exist here, since prebuilt binaries seem to have been used. The warning is noise, and `src/project.test.ts:12` asserts a setting that may have no effect. Consider dropping it or documenting the limitation in the design.
- `tsconfig.json:7` excludes `src/service-worker.ts` from `svelte-check`, so the stub worker is not type-checked. The stub is tiny, but it is a gap.
- The "Failing migration" e2e test fails the start with a corrupt DB file, which makes `new Database()` or the migration throw. It does not exercise a failing SQL migration. That is acceptable, but the test name is slightly broader than what it proves.
- The scenario "Generate from a schema change" runs `npx drizzle-kit generate` directly, not `npm run db:generate`. This is acceptable because of the temporary-directory requirement.
- I created a scratch copy at `.worktrees/other/` (git-ignored) to run the worktree scenario. My `rm -rf .worktrees` was denied by the permission classifier, so the directory is still there. It does not affect `git status` or the checks; the human or Orchestrator can delete it with `rm -rf .worktrees`.

## Iteration 3 — 2026-12-06 — PASS

### Alignment
- The proposal, design, delta specs and tasks agree with each other. There are no main specs yet (`openspec/specs/` is empty), so no delta spec duplicates or contradicts one.
- The code follows D1–D12:
  - `better-sqlite3` driver and `createDb`/`getDb` in `src/lib/server/db/index.ts`.
  - `runMigrations` plus `scripts/migrate.ts`.
  - An initial migration containing only `SELECT 1;`.
  - `npm start` is `db:migrate && HOST=${HOST:-127.0.0.1} node build`.
  - Stub service worker, manifest, three icons and a Playwright config with no browser projects.
- Runtime dependencies are only `drizzle-orm` and `better-sqlite3`, as D11 lists.
- ADR 0001 matches the proposal and the README.

### Checks run
| Command | Result |
|---|---|
| `openspec validate bootstrap-project --strict` | valid |
| `npm run lint` | exit 0 |
| `npm run format:check` | exit 0 |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 11/11 tests passed |
| `npm run test:e2e` | 10/10 tests passed, no browser installed |
| Violations: `src/bad.ts` with `any`, an unformatted line, a type error | `lint`, `format:check` and `check` each exit 1; the file removed afterwards |
| Bad copy in `.worktrees/other/` (lint error, unformatted file, type error, failing test) | lint, format, check and unit still pass; `git status` empty |
| `npm run db:migrate` with `DATABASE_PATH` unset, run twice | `data/recipes.db` created and not listed by `git status`; `__drizzle_migrations` has 1 row after two runs |
| `git status --porcelain` after build and all checks | empty |

I removed my scratch files and `data/` afterwards. `git status --porcelain --ignored` now lists only `.cache/`, `.svelte-kit/`, `build/` and `node_modules/`.

### Completeness
Tasks: 22/22. Requirements: 14/14.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Production build served | Build and start | Yes | `e2e/home.spec.ts:3`, run through `playwright.config.ts:10` (build, then `npm start`) |
| Production build served | Unknown route | Yes | `e2e/home.spec.ts:9` |
| Loopback-only | Default binding | Yes | `e2e/server.spec.ts:54`; `package.json:12` |
| Loopback-only | Explicit host | Yes | `e2e/server.spec.ts:65` reads the start-up message, with no inbound connection |
| No login | Anonymous access | Yes | `e2e/home.spec.ts:3` (`maxRedirects: 0`, 200) |
| Database file | Default location | Yes | `src/lib/server/db/index.test.ts:26` (default path and `git check-ignore`); manual README step; I ran it by hand |
| Database file | Custom location | Yes | `index.test.ts:12` (nested directory); `server.spec.ts:80` (`new/app.db`, the real `npm start` start-up path) |
| Database file | Foreign keys enforced | Yes | `index.test.ts:18` |
| Database file | Not reachable from the browser | Yes | `e2e/bundle.spec.ts:4` |
| Migrations | Apply on a new database | Yes | `migrate.test.ts:16`; I ran `npm run db:migrate` by hand |
| Migrations | Apply is idempotent | Yes | `migrate.test.ts:22` |
| Migrations | Generate from a schema change | Yes | `migrate.test.ts:29` (generated into a temporary directory and applied) |
| Applied at start | Start on a new database | Yes | `server.spec.ts:80` |
| Applied at start | Failing migration | Yes | `server.spec.ts:92` (non-zero exit, nothing listening) |
| Manifest | Linked and served | Yes | `e2e/pwa.spec.ts:3` |
| Manifest | Icons reachable | Yes | `pwa.spec.ts:21` (content type and PNG header size) |
| Service worker | Worker script served | Yes | `pwa.spec.ts:33` |
| Service worker | Registered and active (manual) | Yes | README "Service worker (production build)" |
| Service worker | No interference (manual) | Yes | same README step ("page content must be unchanged"); `src/service-worker.ts` has no fetch handler |
| Installable on desktop | Installability (manual) | Yes | README "Install as a PWA" |
| Node 26 pinned | Pin files agree | Yes | `src/project.test.ts:6` |
| Node 26 pinned | Other versions refused | Yes | `project.test.ts:6` (`engine-strict=true`) |
| Nothing written outside | Caches inside the repository | Yes | `project.test.ts:12`; README manual step; `npm config get cache` prints `<repo>/.cache/npm` |
| Nothing written outside | Ignored paths | Yes | `project.test.ts:17`; `git status` empty after checks |
| Nothing written outside | Other worktrees not scanned | Yes | `project.test.ts:38`; README manual step; I ran it by hand and it passed |
| README documents the project | README sections | Yes | `project.test.ts:24` |
| README documents the project | Documented commands work | Yes | README manual step; I ran each check command and db:migrate/start through the tests |
| Check commands | All checks pass | Yes | the five commands above |
| Check commands | Violations are detected | Yes | README manual step; I ran it by hand |
| Unit tests | Unit suite | Yes | `index.test.ts`, `migrate.test.ts`; `data/recipes.db` was not created by the unit run |
| E2E tests | E2E without browsers | Yes | the e2e run passed with no browser installed; it created only `data/e2e.db` |
| Spec scenarios covered | Coverage | Yes | the table above maps every scenario to a test, a command or a README manual step |

### Quality
- The code is small, readable and idiomatic, with no dead code or duplicated functionality.
- Everything stays within the scope in `proposal.md`.
- The `*.ts` imports and the relative paths work for the CLI script under Node type stripping, as D2 requires.
- `README.md` and ADR 0001 are concise and match the implementation.

### Blocking findings
None.

### Non-blocking notes
1. `.npmrc:2` — npm 11 prints `npm warn Unknown project config "devdir"` on every npm command. `npm config get devdir` prints the relative `.cache/node-gyp`, not an absolute path. The `devdir` line is what the spec asks for and satisfies it, but npm says it will stop working in the next major version. The README says the headers land in `node_modules/better-sqlite3/.cache/node-gyp`. Only the `.npmrc` warning and the relative path differ from the spec's absolute `<repo>/.cache/` wording; I did not run `npm ci` or a source build to check where headers go. Worth revisiting when npm 12 arrives.
2. `tsconfig.json:7` excludes `src/service-worker.ts` from `svelte-check`, so the service worker is not type-checked. This is presumably due to the `webworker` lib conflicting with the DOM types. It is harmless for a 6-line stub, but later changes that grow the worker will need a type-checking setup for it.
3. The three manual README steps were not run in a real browser, as the change expects. The "Checks detect violations" and "Documented commands work" steps are documented rather than automated, as the spec allows.
4. I did not run a full fresh-clone `npm ci` cycle: it needs network access and is outside the sandbox. The tests exercise the setup commands individually.
