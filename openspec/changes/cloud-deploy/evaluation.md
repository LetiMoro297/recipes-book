# Evaluation: cloud-deploy

## Iteration 1 — 2026-12-23 — FAIL

The code behaves as specified in everything I could run. It fails only because two scenarios have no automated test.

### Alignment
The proposal, delta spec, design and tasks agree with each other, with ADRs 0004 and 0005, and with the main specs. No existing requirement is contradicted or duplicated. No findings.

### Checks run
| Command | Result |
|---|---|
| `openspec validate cloud-deploy --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 838/838 pass |
| `npm run test:e2e -- server.spec.ts site-command.spec.ts` | 19/19 pass (regression run; no e2e file covers this change) |
| `npm run build`, then `cf deploy --prebuilt --dry-run`, no token, `HOME` empty | both succeed; `HOME` stayed empty |
| same, with `--no-provision --secrets-file` | succeeds; the three secrets show as hidden |
| `node scripts/update-online-db.ts` with fake credentials | tries `api.cloudflare.com` (blocked by the sandbox) and exits 1, with no fallback to a local database |
| `git status --short` | clean |

### Completeness
Tasks: 8/8. Requirements: 8/8.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Deploy on master | Trigger | yes | `deploy.yml`; `src/deploy.test.ts:37` |
| Deploy order | Order of the steps | yes | `deploy.yml:24-59`; `src/deploy.test.ts:44` |
| Deploy order | Publishable build | yes, run by hand | `deploy.yml:46-52`; **no test** |
| Deploy settings | Missing settings | yes | `deploy.yml:24`; `src/deploy.test.ts:70` |
| Deploy settings | All set | yes | `src/deploy.test.ts:84` |
| Online database migrations | New database | yes | `src/lib/server/db/update.ts`; `update.test.ts:29` |
| Online database migrations | Nothing pending | yes | `update.test.ts:29` |
| Online database migrations | Failing migration | yes | `update.test.ts:67`, plus the step order |
| First load | First deploy | yes | `update.test.ts:29` |
| First load | Later deploy | yes | `update.test.ts:29` |
| First load | Content error | yes | `update.test.ts:56`; exit code set in `content/report.ts` |
| Only from the deploy | Run without settings | yes | `scripts/update-online-db.ts`; `update.test.ts:89` |
| Only from the deploy | Local commands unchanged | yes | `local-state.ts`; `src/cloudflare-config.test.ts:18` (placeholder id) |
| Address and secrets | Configuration | yes | `cloudflare.config.ts`; `cloudflare-config.test.ts:14` |
| Address and secrets | Database id | yes | `cloudflare-config.test.ts:18` |
| Address and secrets | Secrets passed to the deploy | yes | `deploy.yml:59`; `src/deploy.test.ts:90` |
| Steps for the human | Complete list | yes, read by hand | `docs/manual-steps.md:174`; **no test** |

### Quality
- The code follows `design.md` and the conventions.
- Moving the import report into `content/report.ts` avoids duplicating it.
- The only new dependency is `cf`, as the design lists.
- I found no dead code and no changes outside the scope.

### Blocking findings
1. [behaviour] `.github/workflows/deploy.yml:51` — The scenario "Publishable build" has no automated test.
   - **What happens:** `src/deploy.test.ts:44` only compares the command strings. CI runs no dry run, so a change that makes the build unpublishable passes the PR and fails only in the deploy, after the merge into `master`.
   - **Expected:** a test that builds, runs the workflow's deploy check with no Cloudflare login or token, and asserts success. An e2e spec fits, since the e2e run already builds the app. Keep the settings of `cf` inside the repository and telemetry off, as in task 1.2.
   - **Reproduce:** `grep -rn "dry-run\|cf deploy" src e2e` finds only string assertions in `src/deploy.test.ts`.
2. [behaviour] `docs/manual-steps.md:174` — The scenario "Complete list" has no automated test.
   - **What happens:** removing a required step from "Publishing online" fails no check.
   - **Expected:** a test that reads the section and asserts each item the scenario lists. The project already tests documentation scenarios this way (`src/project.test.ts`, `src/ci.test.ts`).
   - **Reproduce:** `grep -rln "manual-steps" src e2e` finds only `src/project.test.ts`, whose assertions do not cover this section.

### Non-blocking notes
- **Test record left behind:** manual step 11 removes the test recipe and ingredients, but the `add_recipe` row in `activity` stays, with `detail = 'prova-limiti'`. This is by design (`schema.ts:265`); one sentence in the step would avoid surprise. I checked the SQL against the schema's cascades but did not run it.
- **Content error exit code:** no test checks that `update-online-db.ts` itself exits non-zero on invalid content. The test stops at `updateDatabase`, and the exit code comes from `reportImport`.
- **Not verified:** I did not check the dashboard button names in `docs/manual-steps.md` against Cloudflare's current documentation, and the real remote database path can only be tested by the first deploy.
- **README:** the rewritten Description paragraph has uneven line lengths (`README.md:5-7`).
