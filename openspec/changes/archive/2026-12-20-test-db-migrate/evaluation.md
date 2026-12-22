## Iteration 1 — 2026-12-20 — PASS

### Alignment
- The proposal, delta spec, design and tasks agree with each other.
- The delta spec is a `MODIFIED` copy of the whole requirement "Server-side SQLite database file". Only the "Default location" scenario differs from the main spec: it now cites the test. Nothing contradicts or duplicates another requirement.
- No ADR is affected.
- The design's "no new dependency" holds. `better-sqlite3` was already used by the code under test.

### Checks run
| Command | Result |
|---|---|
| `openspec status --change test-db-migrate` | 4/4 artifacts complete |
| `openspec validate test-db-migrate --strict` | valid |
| `npm run lint` | no output (clean) |
| `npm run format:check` | all files match Prettier style |
| `npm run check` (svelte-check) | 0 errors, 0 warnings |
| `npm run test:unit` | 45 files, 495 tests passed |
| `git status --short` | clean after the checks. The test left no `data/recipes.db` behind. |

I ran no e2e files. The change has no e2e scenarios, and the Evaluator runs only those covering the change.

### Completeness
Tasks: 3/3. Requirements: 1/1.

- 1.1 is done: `src/lib/server/db/migrate.test.ts:88-110`.
- 1.2 is done: `src/lib/server/db/migrate.test.ts:112-124`.
- 2.1 is done, as the checks above show.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence |
|---|---|---|---|
| Server-side SQLite database file | Default location | Yes | `migrate.test.ts:112-124` asserts `defaultDatabasePath()` is `data/recipes.db` with `DATABASE_PATH` unset, and that `git check-ignore data/recipes.db` returns that path. `migrate.test.ts:88-110` runs the real script on an empty location and asserts the file and its tables. See note 1. |
| Server-side SQLite database file | Custom location | Yes | `migrate.test.ts:88-110` uses `<tempDir>/missing/recipes.db` and asserts exit code 0 and that the file exists. |
| Migrations are generated and applied | Apply on a new database | Yes (existing coverage unchanged) | The new script-level test also asserts exit code 0 and the file's existence. |

I did not re-check the other scenarios of `database` (foreign keys, browser bundle, idempotence, generate, start). The change does not touch them, and the unit run passes.

### Quality
- No code or behaviour changed. The only source diff is the test file, which matches the design:
  - It runs `node scripts/migrate.ts` as a child process through `process.execPath`.
  - It uses `tempDir()` with a missing subdirectory.
  - It opens the file read-only and closes it in `finally`.
  - It asserts `recipe`, `ingredient` and `__drizzle_migrations` with `arrayContaining`.
  - It restores `DATABASE_PATH` in `finally`.
- The existing in-process tests are untouched.
- The imports are tidy, with no dead code or duplication.
- The change stays in scope.

### Blocking findings
None.

### Non-blocking notes
1. The "Default location" scenario says `DATABASE_PATH` is unset and `data/recipes.db` exists, but the test uses a custom path. That is a deliberate, documented decision (`design.md`, "Why not the real default path"). The test covers the default path and the git-ignore separately, so I raise no finding.
2. The script test relies on vitest's working directory being the repository root. `spawnSync` has no `cwd`, and the design says "from the repository root". The existing tests rely on the same thing through `drizzle/` and `tempDir()`. Passing `cwd` explicitly would make the test independent of how vitest is launched. This is optional.
3. `git check-ignore data/recipes.db` works for a file that does not exist, because it matches the path against `.gitignore`. It therefore holds on a clean checkout and in CI.
