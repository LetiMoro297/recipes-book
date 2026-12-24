## Iteration 1 — 2026-12-24 — FAIL

The behaviour matches the spec. The one blocking finding is two code comments that this change made false.

### Alignment
Proposal, delta spec, design and tasks agree with each other. I found no contradiction or duplicate with the main specs (`cloud-deploy`, `ci-checks`, `yaml-backup`, `content-import`) or the ADRs.

### Checks run
| Command | Result |
|---|---|
| `openspec validate staging-site --strict` | valid |
| `openspec validate --all --strict` | 36 passed, 0 failed |
| `npm run lint` | pass (no output) |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 883/883 passed |
| `npm run test:e2e -- e2e/deploy.spec.ts` | 1/1 passed (production publish check; no e2e file covers the new scenarios) |
| `SITE_ENV=staging` build, then `cf deploy --prebuilt --dry-run` | Worker and database named `recipes-book-staging` in the build; dry run passes |
| `git status --short` | clean |

### Completeness
Tasks: 7/7. Requirements: 8/8.

### Scenarios
In the evidence column, `yml` is `.github/workflows/staging.yml`, `wf.test` is `src/staging.test.ts`, `db.test` is `src/lib/server/db/staging.test.ts` and `cfg.test` is `src/cloudflare-config.test.ts`.

| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Staging runs on develop | Triggers and permissions | yes | `yml:5-16`, `wf.test:74` |
| | Manual run on another branch | yes | `yml:24-37`, `wf.test:82` |
| Publish only when checks pass | Same checks as CI | yes | `yml:36-63`, `wf.test:95` |
| Separate Worker and database | Staging configuration | yes | `cloudflare.config.ts:5-17`, `cfg.test:19` |
| | Production configuration | yes | `cloudflare.config.ts:5`, `cfg.test:31` |
| Staging settings | Missing setting | yes | `yml:70-91`, `wf.test:151` |
| | Set to the production database | yes | `yml:88`, `wf.test:158` |
| | Secrets passed to the deploy | yes | `yml:112-122`, `wf.test:164` |
| Production never touched | Without settings | yes | `scripts/update-staging-db.ts:6-15`, `db.test:142` |
| | Same id | yes | `scripts/update-staging-db.ts:16-19`, `db.test:152` |
| Synthetic data only into empty database | New database | yes | `src/lib/server/db/staging.ts:38-46`, `db.test:42` |
| | Data kept across deploys | yes | same, `db.test:62` |
| | Invalid data | yes | same, `db.test:77` |
| Manual reset | Reset | yes | `staging.ts:14-35`, `db.test:87` |
| | Reset of an empty database | yes | `staging.ts:34`, `db.test:113` |
| | Only by hand | yes | `yml:111`, `wf.test:183` |
| Steps for the human | Complete list | yes | `docs/manual-steps.md:231-245`, `wf.test:46` |

### Quality
The code follows `design.md` and is small and readable. There are no new runtime dependencies and no out-of-scope changes. The `README.md` and `docs/` updates are in place, but two code comments were missed (below).

### Blocking findings
1. [quality] `src/lib/server/db/local-state.ts:5` and `src/lib/server/db/local.ts:43`: the comments about who reaches an online database are now false.
   - **What happens:** `local-state.ts` says `D1_DATABASE_ID` is set to "the online one … (only the deploy and the backup do)". `local.ts` says `openOnlineDb` is "For the deploy and the backup only". The staging workflow now sets `D1_DATABASE_ID` to the staging id (`staging.yml`, Build and Update steps), and `scripts/update-staging-db.ts:21` calls `openOnlineDb`, which can then delete every table.
   - **Expected:** both comments name the staging workflow too, and do not imply that "online" means production. `AGENTS.md`, "Documentation", requires updating related documentation in the same change.
   - **Reproduce:** `grep -rn "the backup" src/lib/server/db/local.ts src/lib/server/db/local-state.ts`

### Non-blocking notes
- **Id comparison is literal** (`yml:88`, `update-staging-db.ts:16`): a copy of the production id differing only in case or surrounding spaces would pass both guards, and a manual run would then reset that database. I did not test whether Cloudflare accepts such a variant. Trimming and lowercasing before comparing would be a cheap safeguard.
- **Remote D1 is untested:** the reset's `sqlite_master` and `pragma_foreign_key_list` query (`staging.ts:16-20`) has only run on local D1, where Cloudflare's internal tables and permissions may differ. The design's risks mention only the first load. Try a manual run once the workflow reaches `master`.
- **Vacuous assertion** (`db.test`, the `run` helper): `existsSync(state)` is always false for the online path, which uses `persist: false`. The exit code and message assertions do the real work.
- **Re-running after a secret change** (`docs/google-login.md`): the guide says to re-run "Staging". If the last run was manual, re-running it deletes the data again. `docs/manual-steps.md` says so, but `google-login.md` does not.
- **Replaced reset:** a push can replace a reset still waiting in the queue. The design says to run it again, but the guide does not mention it.

