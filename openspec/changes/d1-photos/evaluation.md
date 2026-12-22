## Iteration 1 — 2026-12-22 — FAIL

One blocking finding, in the test for "No public photo files". The behaviour itself is correct.

### Alignment
The proposal, delta specs, design and tasks agree with each other. I found no contradiction or duplicate against the main specs. The stale Purpose of `site-photos` is already noted in `design.md` for archive time.

### Checks run
| Command | Result |
|---|---|
| `openspec validate d1-photos --strict` | valid |
| `npm run lint` | no errors printed |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit -- --run` | 708/708 pass |
| `npm run test:e2e` on `bundle`, `site`, `site-command`, `recipe-page`, `ingredient-page` | 53/53 pass |
| Scan of `.svelte-kit` and `.cloudflare/output` for the 10 repository photos, raw or base64 | 0 hits |
| `git status --short` | clean |

I did not run `npm run content:import` on its own; the import tests and the e2e servers cover loading.

### Completeness
Tasks: 8/8 ticked (3.3 is done, but see finding 1). Requirements: 7/7 added or modified requirements implemented; the removed one is gone from the code.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Photo route paths | Recipe photo; served from the tracked folder | yes | `src/lib/server/photos.ts:11`, `e2e/site.spec.ts:103` |
| | Photo not there at the build | yes | `e2e/site.spec.ts:60` |
| | Ingredient photo of the same id | yes | `e2e/site.spec.ts:75`, `src/lib/server/photos.test.ts` |
| | Dev server | yes | `e2e/site-command.spec.ts:17` |
| Photo not found | Unknown id, no photo, other section, traversal | yes | `+server.ts:7`, `e2e/site.spec.ts:75`, `:88` |
| | File removed after the import | yes | `e2e/site.spec.ts:60` (removes the folder, does not rebuild) |
| No public photo files | Build output | yes, **test incomplete** | `e2e/bundle.spec.ts:19` |
| Photo file checks | Extension, `.jpeg`, uppercase, wrong place | yes | `validate.ts:216`, existing tests |
| | 400 001 and 400 000 bytes | yes | `validate.ts:223`, `validate.test.ts`, `import.test.ts` |
| First load | First import, photo column and rows, repository content | yes | `write.ts:55`, `:74`, `write.test.ts`, `import.test.ts` |
| Photo bytes tables | One per item, missing item, cascade | yes | `schema.ts:221`, `schema.test.ts` |
| Site command data update | Failing migration, import errors | yes (wording change only) | `command.test.ts:79`, `site-command.spec.ts:32` |

### Quality
The code follows `design.md` and the conventions. There is no new dependency, dead code or out-of-scope change. `Uint8Array.fromBase64` works in the production build (e2e) and in Node 26.

### Blocking findings
1. **[behaviour] `e2e/bundle.spec.ts:20`: the new test does not scan the deployed build.**
   - **What happens:** it reads only `.svelte-kit`. The build also writes `.cloudflare/output/v1/workers/default/`, with the Worker bundle and `assets/`, the public static files. `dev-environment` counts `.cloudflare/` as build output.
   - **What is expected:** the scenario "Build output" says *no file of the build output* holds a photo, so the automated test must cover `.cloudflare/output`.
   - **How to reproduce:** from the code, a photo present only under `.cloudflare/output/v1/workers/default/assets/` would leave the test green. I did not plant one. My scan found no photo there today.
   - **Fix:** scan `.cloudflare/output` as well as `.svelte-kit`.

### Non-blocking notes
- `src/lib/server/content/validate.ts:216-224`: a photo that is both over the limit and orphaned (or has the wrong extension) reports only the first problem. The size error appears on the next run. The `else if` chain predates this change.
- `e2e/site.spec.ts:61`: "File removed after the import" also says the site is built again. The test does not rebuild. This is acceptable once finding 1 shows that the build holds no photo.

Temporary files: none left
## Iteration 2 — 2026-12-22 — PASS

### Alignment
The proposal, delta specs, design and tasks agree with each other and with ADR 0004. No delta contradicts or duplicates a main requirement, and the stale main-spec texts (photos from the build, "previous data", the table list) are all replaced by deltas.

The exception is the `Purpose` of `site-photos`, which a delta cannot change. `design.md` leaves it to archive time.

### Checks run
| Command | Result |
|---|---|
| `openspec validate d1-photos --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 708/708 passed |
| `npm run test:e2e -- e2e/site.spec.ts e2e/bundle.spec.ts e2e/site-command.spec.ts` | 20/20 passed |
| `git status --porcelain` (after the runs) | clean |

`npm run content:import` was not run on its own. The repository content is imported by `import.test.ts` and by the e2e tests.

### Completeness
Tasks: 8/8. Requirements: 7/7 added or modified are implemented, and the removed one is gone.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Photo route paths | Recipe photo | yes | `foto/[section=section]/[id]/+server.ts:6`, `photos.ts:11`; `e2e/site.spec.ts:103` |
| | Served from the tracked folder | yes | `e2e/site.spec.ts:103` |
| | Photo not there at the build (400 000 bytes) | yes | `e2e/site.spec.ts:60` |
| | Ingredient photo of the same id | yes | `e2e/site.spec.ts:75`, `photos.test.ts:26` |
| | Dev server | yes | `e2e/site-command.spec.ts:17` |
| Photo not found | Unknown id / No photo | yes | `e2e/site.spec.ts:75`, `photos.test.ts:33` |
| | File removed after the import | yes | `e2e/site.spec.ts:60` (see note 2) |
| | Other section / Path traversal | yes | `e2e/site.spec.ts:75`, `:88` |
| No public photo files | Build output | yes | glob removed; `e2e/bundle.spec.ts:19` |
| Photo file checks | Wrong, `.jpeg` and uppercase extension; wrong place | yes | `validate.ts:216`, `read.ts:30`; unit tests pass |
| | Too big / At the limit | yes | `validate.ts:223`; `validate.test.ts`, `import.test.ts` |
| First load holds exactly the content | First import / Photos set the column / Repository content | yes | `write.ts:55`, `:74`; `write.test.ts`, `import.test.ts` |
| Photo bytes tables | One per item / Missing item / Deleted with item | yes | `schema.ts:221`; `schema.test.ts:426` |
| Site command data update | Failing migration stops | yes | `command.test.ts:105` |
| | Import errors do not stop | yes | `package.json:12`; `command.test.ts:96` |

### Quality
The code follows `design.md` and the conventions. There is no new dependency, dead code or out-of-scope change. `Uint8Array.fromBase64` works on both the preview and dev servers, and `package.json` requires Node 26. `README.md` and `docs/content.md` are updated, and `docs/manual-steps.md` needs no change.

### Blocking findings
None.

### Non-blocking notes
1. `src/lib/server/content/validate.ts:216-225`: a photo over the limit that also has a wrong extension or no matching id reports only the first problem. The size error appears on the next run, after the first is fixed. The one-error-per-photo chain already existed, and the delta scenario assumes the recipe exists.
2. `e2e/site.spec.ts:61`: the "File removed after the import" scenario says the site is built again, but the test only removes the photos folder. The result is the same, because those photos were never in the build.
3. At archive, update the `Purpose` of `openspec/specs/site-photos/spec.md`, as `design.md` says.

Temporary files: none left
