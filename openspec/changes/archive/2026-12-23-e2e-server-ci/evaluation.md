## Iteration 1 — 2026-12-23 — PASS

### Alignment
The proposal, delta spec, design and tasks agree with each other. The added requirement neither contradicts nor duplicates anything in `project-checks`. Keeping both folders empty while disabling Node's compile cache is consistent with `dev-environment`, "Nothing written outside", which is about files of the Cloudflare tools. No ADR is affected.

### Checks run
| Command | Result |
|---|---|
| `openspec validate e2e-server-ci --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` (sandboxed) | 847 passed, 4 failed in `backup.test.ts`: the sandbox blocks `git init` from writing `.git/config` |
| `npm run test:unit -- src/lib/server/backup/backup.test.ts` (outside the sandbox) | 12/12 passed |
| `env -u NODE_DISABLE_COMPILE_CACHE CI=1 npm run test:e2e -- e2e/server.spec.ts` | 9 passed |
| `env -u CI NODE_DISABLE_COMPILE_CACHE=1 npm run test:e2e -- e2e/server.spec.ts` | 9 passed, none skipped |
| `git status --porcelain` | clean |

### Completeness
Tasks: 4/4. Requirements: 1/1.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Server tests independent of the shell | Coloured output | Yes | `e2e/support.ts:78` strips the colour codes; `e2e/server.spec.ts:71-83` passes with `CI=1` |
| Server tests independent of the shell | Compile cache enabled | Yes | `e2e/server.spec.ts:171` disables the cache for the spawned commands; `e2e/server.spec.ts:155-193` passes with the variable unset |

### Quality
- The change follows `design.md`: it uses `stripVTControlCharacters`, removes the `FORCE_COLOR` deletion and sets the variable next to `HOME` and `TMPDIR`.
- The diff is small and stays in scope. It adds no dependency and leaves no dead code.
- Both folders are still required to be empty.

### Blocking findings
None.

### Non-blocking notes
1. `run()` in `e2e/support.ts` is shared, so servers in other e2e files now receive `FORCE_COLOR` too. The other caller of `output()` found, `e2e/dev.spec.ts:45`, checks plain text, which stripping preserves. That file was not run, as it covers none of the change's scenarios.
2. The two failures were not reproduced on the base code (task 2.1's "both tests fail this way before the fix"), since that would have meant changing the worktree.
3. The sandbox denied connections to the machine's network address. The existing `reachable(lanAddress, …) === false` assertions therefore pass here whatever the server binds to. This change does not touch them.
