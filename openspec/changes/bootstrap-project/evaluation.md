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
