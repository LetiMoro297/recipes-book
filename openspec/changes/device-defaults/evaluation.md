## Iteration 1 — 2026-12-31 — FAIL

The code behaves as specified in everything I ran. The three blocking findings are all about documentation and its coverage.

### Alignment
Proposal, design, delta specs and tasks agree with each other. The delta specs cover every main requirement the change affects, with no contradiction or duplication, and no ADR is involved. The README scenario's "in order" is the one doubtful wording (finding 2).

### Checks run
| Command | Result |
|---|---|
| `openspec validate device-defaults --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 101 files, 1170 tests passed |
| `npm run test:e2e -- tests/e2e/server.spec.ts` | 9/9 passed. The sandbox blocked some network calls, with no effect on the result |
| `npm run browsers:install -- --dry-run` (shared) | install locations are under `.cache/ms-playwright/` |
| `npm run test:browser -- --list` | 120 tests listed through the wrapper |
| `isSharedDevice()` in this worktree without `RECIPES_DEVICE` | finds the checkout's settings file; the sandbox denies reading it, so it stops and names the file |
| Temporary `.claude/worktrees/other/` with a lint/format/type error and a failing test | lint, format and types pass, no worktree test is listed, `git status` clean; probe removed |

Not run:
- **Browser tests:** no browser starts in the sandbox.
- **Manual steps:** "Install location" and "Browsers missing".
- **Unit suite as a dedicated device:** it could write outside the repository on this computer. The dedicated cases in `tools-env.test.ts` did run.

### Completeness
Tasks: 11/11. Requirements: 7/8 ("Customisable configuration documented" is incomplete, findings 1 and 2).

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Kind of device | From the environment | yes | `device.ts:10`; `device.test.ts:16` |
| | From the checkout, in a worktree | yes | `device.ts:38-47`; `device.test.ts:25` |
| | Nothing set | yes | `device.ts:17-24`; `device.test.ts:41` |
| Doubt stops the command | Invalid or unreadable file | yes | `device.ts:16-22`; `device.test.ts:45,50`, `tools-env.test.ts:58` |
| | Unknown value | yes | `device.ts:27-31`; `device.test.ts:57` |
| Configuration documented | Example file | yes | `.env.example`; `project.test.ts:32` |
| | README | **no** | `README.md:19-71`; no test |
| Where the tools keep files | Settings applied | yes | `tools-env.ts:19-37`; `tools-env.test.ts:43` |
| | Dedicated device | yes | `tools-env.ts:19`; `tools-env.test.ts:50` |
| | Nothing written outside | yes | `server.spec.ts:155` |
| | Home folder of the tools exists | yes | `tools-env.ts:21-25`; `tools-env.test.ts:73` |
| Caches and ignored paths | Caches inside the repository | yes | `.npmrc`; `project.test.ts:13`, manual step |
| | Ignored paths | yes | `.gitignore`; `project.test.ts:17` |
| | Other worktrees not scanned | yes | `project.test.ts:91`, probe above; manual step is stale (finding 3) |
| Browsers only on request | Only from their command | yes | `package.json:19-20`; `project.test.ts:107` |
| Where the browsers are kept | Install location | dry run only | `tools-env.ts:35`; manual step `manual-steps.md:28` |
| | Command environment | yes | `scripts/with-tools-env.ts`; `tools-env.test.ts:86` |
| | Browsers missing | not run | manual step `manual-steps.md:29` |
| Browsers for CI | Install before the tests | yes | `ci.yml`, `staging.yml`; `ci.test.ts:72` |
| | Push and PR | not run (GitHub only) | workflow steps unchanged apart from a comment |

### Quality
The code follows `design.md`, is small and readable, and adds no dependency or dead code.

### Blocking findings
1. **[behaviour]** `src/project.test.ts`: the scenario "Customisable configuration documented / README" has no automated test and no manual step.
   - **Expected:** a test of the README's required content, like the one for `.env.example` at line 32.
   - **Reproduce:** `grep -n README src/project.test.ts` finds nothing, and `docs/manual-steps.md` has no step for this content.
2. **[behaviour]** `README.md:36-71`: the content is not in the order the scenario gives.
   - **What happens:** the order is: nothing written outside (36), dedicated to shared (41), Claude Code and `jq` (44), the two variables (56-63), template entries (65-71).
   - **Expected:** the two variables, Claude Code and `jq`, dedicated to shared, nothing written outside, then template entries.
   - **Fix:** reorder the README. If "in order" was meant only for the setup steps, the scenario should say so instead.
3. **[quality]** `docs/manual-steps.md:30`: "Other worktrees" still covers only `.worktrees/other/`.
   - **Expected:** it also covers `.claude/worktrees/other/`, as the modified scenario does. The proposal says the manual checks are aligned, and `AGENTS.md` requires related docs to be updated in the same change.

### Non-blocking notes
- **Running from a subfolder:** on a shared computer without `RECIPES_DEVICE`, a script run directly from a subfolder finds no settings file and counts as dedicated (`device.ts:37`). Before, its files stayed in a `.cache/` inside the repository. `npm run` is unaffected, and `design.md` chooses no upward search.
- **Unusual `.git` files:** a `.git` file without `commondir` (submodule, `--separate-git-dir`) stops every command. This is consistent with the design.
- **Partial test:** "From the environment" is tested only with an invalid settings file, not a missing or unreadable one (`device.test.ts:16`). The code does not open the file in any of these cases.
- **Workflow comments:** `ci.yml` and `staging.yml` have a comment-only edit, although the proposal says "no workflow change". The edit is correct, since the old comment was stale.

Temporary files: none left
