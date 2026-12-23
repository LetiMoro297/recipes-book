## Iteration 1 — 2026-12-22 — PASS

### Alignment
Proposal, design, delta specs and tasks agree with each other and with ADRs 0004 and 0005. No delta contradicts an existing requirement. Two main-spec leftovers are listed in the notes.

### Checks run
| Command | Result |
|---|---|
| `openspec validate d1-read --strict` | valid |
| `openspec validate --all --strict` | 29 passed, 0 failed |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 700/700 |
| `npm run test:e2e` | 98/98. `server.spec.ts` and `site-command.spec.ts` rerun: 19/19 |
| Manual probe of `vite preview` | every listening socket (site, debug port 9229, workerd) is on `127.0.0.1`; pages, 404s, photo headers and the 503 save answer as specified |
| `git status --porcelain` | clean |

### Completeness
Tasks: 24/24. Requirements (added or modified): 36/36.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| app-runtime: build served by Workers | build and start, same pages, 404, nothing published | yes | `package.json:9-14`; `server.spec.ts:27`, `site.spec.ts:106`, `project.test.ts:63` |
| Loopback only, explicit host, port in use | all three | yes | `--strictPort`, `--host`; `server.spec.ts:27,41,57`, socket list above |
| Site command browser | all four | yes | `scripts/site.ts`; `site-command.spec.ts:127-167` |
| Database in D1 | default and custom location, shared, foreign keys, YAML not read, not in bundle | yes | `db/local.ts`, `local-state.ts`; `db/index.test.ts`, `migrate.test.ts:121`, `site-command.spec.ts:47`, `recipe-page.spec.ts:323`, `bundle.spec.ts` |
| Bounded calls | 120 recipes, card and page agree | yes | `catalog.ts` uses one batch per read; `catalog.test.ts:313,345` |
| Migrations | new, idempotent, generated, failure, at start | yes | `migrate.test.ts:37-118`, `server.spec.ts:71` |
| Loaded once | second import, later rows, broken files, concurrent | yes | `content/import.ts:33`; `import.test.ts:92-127`, `command.test.ts:80` |
| Plurals, first load, all or nothing | all | yes | `content/write.ts:62`; `import.test.ts:33-190`, `validate.test.ts` |
| Import, start, data update, dev | all | yes | `command.test.ts`, `server.spec.ts:82-126`, `site-command.spec.ts:17-45` |
| Photo id and file checks | all | yes | `validate.ts:203`; `validate.test.ts`, `read.test.ts` |
| Adding suspended, command suspended | refusals, documented | yes | `+page.server.ts` save, `scripts/add-content.ts`, `docs/content.md`; `save.test.ts`, `command.test.ts:115`, `add-wizard.spec.ts:134` |
| Saving suspended, choice page, wizard changes | all automated ones; manual ones have a step | yes | `save.test.ts`, `add-wizard.spec.ts`, `submit.test.ts`, `docs/manual-steps.md` |
| Content paths, final photos | all | yes | `paths.test.ts`, `import.test.ts:172`, `project.test.ts:32` |
| Photo route | recipe, ingredient, dev server, headers, 404s, traversal | yes | `photos.ts`, `foto/.../+server.ts`; `site.spec.ts:62-129`, `photos.test.ts`, `photo.test.ts` |
| Tools stay inside the repository | settings, nothing outside, `.wrangler` present | yes | `tools-env.ts`; `tools-env.test.ts`, `server.spec.ts:129` |
| Project checks, CI | throw-away D1 state | yes | `ci.yml`, `playwright.config.ts`; `ci.test.ts:78` |

### Quality
The code follows `design.md` and the conventions. Dependencies match design §11, and no photo file changed.

### Blocking findings
None.

### Non-blocking notes
1. **Photos are also public static files.** `foto/[section=section]/[id]/+server.ts:7`: the `?url` glob puts every photo in `.cloudflare/output/.../assets/_app/immutable/assets/<name>.<hash>.webp`. Those are served without going through the Worker's photo route, including photos the database does not name. It is harmless while the site is local. Once accounts exist, these files would bypass the login, so `d1-photos` should remove the glob before `cloud-deploy`.
2. **Stale main requirement.** `openspec/specs/app-runtime/spec.md:47,55` ("Site command data update") still says an import error leaves "the previous data". An import now fails only on an empty database. No delta updates it.
3. **Untestable scenario.** `openspec/specs/site-add-wizard/spec.md:566` ("Discarded after the save") cannot happen while saving is suspended.
4. **Content-batch check is now weak.** `npm run content:import` on an already loaded database exits 0 without reading any file. `AGENTS.md` and `docs/agents/evaluator.md` still use it to check content batches, so it needs a fresh `D1_STATE_PATH`.
5. **Stale process documents.** `docs/agents/chef.md`, `docs/agents/orchestrator.md` and `.claude/skills/pr-description` still mention `data/photos/`. Changing them needs a process session.
6. **`PHOTOS_PATH` is only half honoured.** The site always serves from `content/photos`, so a load with another `PHOTOS_PATH` stores names that answer 404. The specs allow this, but the `README.md` variable table could say so.
7. **Duplicated configuration.** `db/local.ts:470-473` repeats the Worker name and compatibility date from `cloudflare.config.ts`; only the database id is shared.
8. **The loopback test can pass for the wrong reason.** In the sandbox, the connection to the LAN address in `server.spec.ts:35` is blocked whatever the server does. I confirmed loopback-only from the socket list instead.

Temporary files: none left
