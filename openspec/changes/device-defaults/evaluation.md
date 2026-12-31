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

## Iteration 2 — 2026-12-31 — FAIL

One blocking finding: a sentence in `docs/publishing.md` is now false on a dedicated computer. All the checks I ran pass, and I found no defect in the code.

### Alignment
Proposal, delta specs, design and tasks agree with each other. The renamed and modified requirements match the main specs they replace, and I found no contradiction with the ADRs. `docs/publishing.md` is missing from the proposal's Impact list and from the tasks (finding 1).

### Checks run
| Command | Result |
|---|---|
| `openspec validate device-defaults --strict` | Pass |
| `npm run lint` | Pass |
| `npm run format:check` | Pass |
| `npm run check` | Pass, 0 errors, 0 warnings |
| `npm run test:unit` | Pass, 1171 tests in 101 files |
| `npm run test:e2e -- tests/e2e/server.spec.ts` | Pass, 9/9. The sandbox blocked the network-address requests (expected, see conventions) and one to the npm registry; not rerun |
| Browser tests | Not run: `docs/agents/devices/shared.md` allows it only when the human asks |
| `git status --porcelain` | Empty |

### Completeness
Tasks: 11/11. Requirements: 6/6 implemented.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Kind of device | From the environment | Yes | `device.ts:9`; `device.test.ts:16` |
| | From the checkout, in a worktree | Yes | `device.ts:39-47`; `device.test.ts:25` |
| | Nothing set | Yes | `device.ts:17,21-22`; `device.test.ts:41` |
| A doubt stops the command | Invalid or unreadable file | Yes | `device.ts:14-20`; `device.test.ts:45,50`; `tools-env.test.ts:58` |
| | Unknown value | Yes | `device.ts:25-29`; `device.test.ts:57` |
| Configuration documented | Example file | Yes | `.env.example`; `project.test.ts:33` |
| | README | Yes | `README.md:19-73`; `project.test.ts:50` |
| Where the tools keep their files | Settings applied | Yes | `tools-env.ts:16-37`; `tools-env.test.ts:43` |
| | Dedicated device | Yes | `tools-env.ts:11-16`; `tools-env.test.ts:50` |
| | Nothing written outside | Yes | `server.spec.ts:155` (passed) |
| | Home folder of the tools exists | Yes | `tools-env.ts:19-23`; `tools-env.test.ts:73` |
| Caches and ignored paths | Caches inside the repository | Yes, by reading | `.npmrc`, unchanged |
| | Ignored paths | Yes | `git status` empty after the checks |
| | Other worktrees are not scanned | Yes, by reading; the scenario itself was not run | `.gitignore`, `eslint.config.js`, `vite.config.ts:43`, `tsconfig.json`; `project.test.ts:115` |
| Browsers only on request | Browsers only from their command | Yes | `package.json:19-20`; `project.test.ts:131` |
| Where the browsers are kept | Install location | Manual step, not run | `docs/manual-steps.md` |
| | Command environment | Yes | `with-tools-env.ts`; `tools-env.test.ts:86` |
| | Browsers missing | Manual step, not run | `docs/manual-steps.md` |
| Browsers for the browser tests | Install before the tests | Yes | `ci.yml` and `staging.yml`, only comments changed |
| | Push to develop and PR to master | CI only, not run | Same steps as before |

### Quality
The code follows `design.md`, is small and readable, adds no dependency and stays in scope.

### Blocking findings
1. [quality] `docs/publishing.md:77`: the text says "The `--import` keeps the files of `cf` inside the repository, which plain `npx cf` does not."
   - **What happens:** on a dedicated computer this is now false. `tools-env.ts:16` moves the folders only on a shared one, so there the `--import` only turns telemetry and the metadata download off.
   - **Expected:** the sentence says the files stay in the repository only on a shared computer. `AGENTS.md`, "Documentation", requires a change that alters behaviour to update the related docs in the same change.
   - **How to reproduce:** on a computer with no `RECIPES_DEVICE` and no settings file, run the command at line 82. `XDG_CONFIG_HOME` and the `WRANGLER_*` folders are left as they were (the "Dedicated device" case in `tools-env.test.ts:50`).

### Non-blocking notes
- `scripts/with-tools-env.ts:6-8`: a child killed by a signal exits 1. Ctrl+C can also end the wrapper before Playwright finishes closing, because `spawnSync` installs no signal handling. I did not reproduce the latter.
- `device.ts` looks for the checkout from the current folder. A script run directly from a subfolder on a shared computer, without the variable, counts as dedicated. This follows `design.md`, which assumes the project root.
- `README.md:58` repeats the requirement in `docs/agents/runtimes/claude-code.md:9` (Claude Code version and `jq`). The delta spec asks for it in the README.

Temporary files: none left

## Iteration 3 — 2026-12-31 — PASS

### Alignment
- Proposal, delta specs, design and tasks agree with each other.
- The renamed and modified requirements replace the main-spec ones they conflict with: tools inside the repository, browsers inside the repository or checkout, and ignored paths.
- I found no contradiction or duplicate in the other main specs I searched. I did not open the ADRs.

### Checks run
| Command | Result |
|---|---|
| `openspec validate device-defaults --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 101 files, 1171 tests passed |
| `npm run test:e2e -- tests/e2e/server.spec.ts` | 9 passed (the sandbox denied a few network connections) |
| Wrapper with `RECIPES_DEVICE=Shared` | stops, naming the variable |
| Wrapper with `shared` and a child exiting 7 | exit 7 |
| Wrapper with no `RECIPES_DEVICE`, from this worktree | resolves the project checkout's settings file; the sandbox blocks reading it (`EPERM`), so it stops and names the file, as specified |
| `git status --porcelain` | empty |

Not run: `browsers:install`, `test:browser` (no browser starts in the sandbox, and nobody asked for a run outside it) and the CI workflows.

### Completeness
Tasks: 11/11. Requirements: 8/8.

### Scenarios
Test files are in `src/lib/server/db/` unless a path is given.

| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Kind of device | From the environment | yes | `device.ts:8`, `device.test.ts:16` |
| | From the checkout, in a worktree | yes | `device.ts:38`, `device.test.ts:25`, probe above |
| | Nothing set | yes | `device.ts:8`, `device.test.ts:41` |
| Doubt stops the command | Invalid or unreadable file | yes | `device.ts:8`, `device.test.ts:45,50`, `tools-env.test.ts:58` |
| | Unknown value | yes | `device.ts:25`, `device.test.ts:57` |
| Configuration documented | Example file | yes | `.env.example`, `src/project.test.ts:32` |
| | README | yes | `README.md`, `src/project.test.ts:49` |
| Where the tools keep files | Settings applied | yes | `tools-env.ts:17`, `tools-env.test.ts:43` |
| | Dedicated device | yes | `tools-env.ts:17`, `tools-env.test.ts:50` |
| | Nothing written outside | yes | `tests/e2e/server.spec.ts:155` |
| | Tools' home folder exists | yes | `tools-env.ts:17`, `tools-env.test.ts:73` |
| Caches and ignored paths | Caches inside the repository | yes | `.npmrc`, `src/project.test.ts:13` |
| | Ignored paths | yes | `git status` empty after the checks |
| | Other worktrees not scanned | yes | ignore lists, `src/project.test.ts:115` |
| Browsers only on request | From their command | yes | `package.json:19-20`, `src/project.test.ts:131` |
| Where the browsers are kept | Install location | by reading | `tools-env.ts:17`; manual step |
| | Command environment | yes | `scripts/with-tools-env.ts`, `tools-env.test.ts:86` |
| | Browsers missing | by reading | Playwright's own behaviour; manual step |
| Browsers installed in CI | Install before the tests | yes | `ci.yml:42,45`, `staging.yml:64,67` |
| | Push to develop and PR to master | by reading | workflow steps unchanged apart from a comment |

### Quality
The code follows `design.md`. It is small and readable, with no new dependency, dead code or duplication.

### Blocking findings
None.

### Non-blocking notes
1. **Proposal is slightly inaccurate:** `proposal.md`, "Impact", says there is no workflow change and does not list `docs/publishing.md`. The diff edits a comment in `ci.yml` and `staging.yml`, and one sentence in `publishing.md`.
2. **Dedicated computers lose a note:** `docs/conventions.md` now points agents to the sandbox limits only for shared computers. An agent on a dedicated one is no longer told that browsers may not start in its sandbox.
3. **Empty value:** `"RECIPES_DEVICE": ""` in the settings file stops the command, while an empty environment variable counts as not set. The spec's "no value" could be read either way.
4. **README claim may be too broad (from reading, not measured):** "Only with `shared` is nothing written outside the repository" lists Playwright's temporary files. `test:e2e` does not go through `tools-env.ts`, so its runner probably still uses the system temporary folder. The base branch behaved the same way.
5. **Test coverage:**
   - The "writes no file" clause is asserted through `tools-env.ts` only for invalid JSON, not for an array or an unreadable file.
   - The unreadable-file test (`device.test.ts:50`) would fail if run as root.

Temporary files: I created no files of my own. The tool caches `node-compile-cache`, `playwright-transform-cache-501` and `tsx-501` in `$TMPDIR` existed before this run, and my checks may have added entries to them. I left them because other sessions share them.
