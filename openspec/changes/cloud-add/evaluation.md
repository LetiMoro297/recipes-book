## Iteration 1 — 2026-12-23 — FAIL

Two blocking findings, both in the end-to-end tests of the production build. Everything else I checked holds.

### Alignment
- Proposal, delta specs, design and tasks agree with each other and with ADR 0005.
- The stale texts in the main specs (suspended, 503, 100 MB, WebP only, YAML check) are all covered by the deltas, or by the Purpose updates the design leaves for the archive.
- No `[spec]` finding.

### Checks run
| Command | Result |
|---|---|
| `openspec validate cloud-add --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 804/804 pass |
| `npm run db:generate` | no schema changes |
| `npm run test:e2e -- e2e/add-wizard.spec.ts e2e/bundle.spec.ts` | **1 failed**, 15 passed; the failure is intermittent (finding 2) |
| `npm run test:e2e -- e2e/access.spec.ts` | **1 failed**, 11 passed (finding 1) |
| Probe on the production build: 19 new ingredients and 20 photos of 400 000 bytes | 303, photos stored |
| Probe: 10 posts of a body over 10 MB | 413 ×5, 500 ×2, `ECONNRESET` ×2, `EPIPE` ×1 |
| `git status --short` | clean |

I did not run the manual steps.

### Completeness
Tasks: 15/15 ticked and done. Requirements: 22/22 implemented; the 413 of "Limits of an upload" is not reliable at runtime.

### Scenarios
`save` = `src/lib/server/add-content/save.ts`, `check` = `check.ts`, `action` = `src/routes/aggiungi/[kind=addKind]/[step]/+page.server.ts`, `save.test` = `src/routes/aggiungi/save.test.ts`.

| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Recipe YAML | Exact text, awkward texts, groups, group missing, optional values | yes | `serialize.ts` unchanged; unit suite |
| Existing ids | Existing recipe; ingredient and empty id; same id across kinds | yes | `check`; `check.test.ts:125-151` |
| Core writes nothing | Content unchanged | yes | `check` is pure, `existing.ts` only reads; `save.test:165` |
| Rules of the full check | Name used, index title, repeated values, same verdict | yes | `check`; `check.test.ts:68-111` |
| Recipe with new ingredients | Errors in both | yes | `check`; `check.test.ts:157` |
| Blank texts | Required and optional | yes | `submit.ts`; `submit.test.ts:200` |
| Saved in database | Recipe with new ingredient, ingredient alone, same rows, groups unused | yes | `save`, `content/write.ts`; `save.test:81-157`, e2e `add-wizard:145` |
| All or nothing | Failure in the middle | yes | `save`; `save.test:322` |
| Conflict | Same recipe; same new ingredient | yes | `save`; `save.test:339-375` |
| Photos saved | With photos, none, of something else | yes | `add-content/photos.ts`; `save.test:227-255` |
| Received photos | Not a JPEG; at the limit | yes | same; `save.test:265-277` |
| Content files untouched | No file written, documented, restart | yes | e2e `add-wizard:145, 252`; `docs/content.md:6` |
| Choice page | Over HTTP, no notice | yes | e2e `add-wizard:20`; `page.test.ts:5` |
| Choice page | Home button (manual) | not run | manual step |
| One write seam | No file writes | yes | `save.test:402` |
| Save action | Recipe, ingredient, refused, unknown place | yes | `action`; e2e `add-wizard:145-208`, `save.test:165-182` |
| Save action | From the browser (manual) | not run | `docs/manual-steps.md` |
| Photos prepared | Size; heavy photo | yes | `shrink.ts`; `shrink.test.ts:4-19` |
| Photos prepared | Real browsers (manual) | not run | `docs/manual-steps.md` |
| Being prepared | States; two quick choices | yes | `wizard-state.svelte.ts`; `wizard-state.test.ts:84-110`, `screens.test.ts:535` |
| Limits | Number of photos | yes | `photos.test.ts:14` |
| Limits | Server: 21 photos, then 413 | **unreliable** | `action`; `save.test:205, 284` pass; production build fails (finding 2) |
| Save not answered | Body fails | yes | `action`; `save.test:188` |
| Save not answered | Server stopped (manual) | not run | `docs/manual-steps.md` |
| Photo response | Content types | yes | `foto/.../+server.ts`; `photo.test.ts`, e2e `add-wizard:167`, `site.spec.ts:68` |
| Activity log | Recipe added; nothing recorded | yes | `save`; `save.test:81-100, 165` |
| Terminal command | Command run | yes | `scripts/add-content.ts`; `command.test.ts:115` |

### Quality
The code follows the design. There is one writer of content rows, no new dependency and no migration, and the replaced code is removed. The docs are updated.

### Blocking findings
1. **[quality]** `e2e/access.spec.ts:166`: the test still expects the removed suspended save.
   - **Happens:** `Expected: 503, Received: 400`, on the test "a reader reads but has no add pages; the owner changes level and blocks". The rest of that test (level change, block, no log shown) then never runs. CI would be red.
   - **Expected:** the test matches "Save action" (an empty post by a user who can add is refused with 400) and passes.
   - **Reproduce:** `npm run test:e2e -- e2e/access.spec.ts`

2. **[behaviour]** `src/routes/aggiungi/[kind=addKind]/[step]/+page.server.ts:29-30`: a body declared over 10 MB does not reliably get HTTP 413 on the production build.
   - **Happens:** the action answers without reading the body, and the server log shows `413 Payload Too Large`. The client often gets 500, `ECONNRESET` or `EPIPE` instead, and the preview server logs `TypeError: fetch failed` from miniflare's `dispatchFetch`.
   - **Effect on the test:** `e2e/add-wizard.spec.ts:201-202` failed in 6 of 11 runs.
   - **Expected:** "Limits of an upload", scenario "Server": HTTP 413 and nothing written, every time, with a test that passes reliably.
   - **Reproduce:** run this a few times: `npm run test:e2e -- e2e/add-wizard.spec.ts -g 'refuses wrong drafts'`
   - **Scope:** I only saw this on the local `vite preview` server; I can't tell whether Cloudflare does the same. The unit test at `save.test:205` calls the action directly, so it cannot catch it.
   - **Possible conflict:** if the only fix is to drain or cancel the body before answering, check it against "without reading it". That wording may then need to change.

### Non-blocking notes
- `docs/roadmap.md:34` still lists two leftovers this change appears to settle: the "Saving is suspended" wording and the old e2e test in `add-wizard.spec.ts`. The roadmap is the Orchestrator's to update.
- The 10 ms CPU limit and real JPEG encoding in Safari remain unverified, as the design's risks already say.

Temporary files: none left
