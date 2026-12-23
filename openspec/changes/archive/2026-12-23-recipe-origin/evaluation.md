## Iteration 1 — 2026-12-23 — FAIL

### Alignment
Proposal, design, tasks and delta specs agree with each other and with ADRs 0005 and 0006. The delta for `site-add-wizard` is incomplete: two main-spec scenarios still count 15 recipe questions, and there are now 16 (finding 1).

### Checks run
| Command | Result |
|---|---|
| `openspec validate recipe-origin --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 80 files, 825 tests passed |
| `npm run test:e2e -- recipe-page add-wizard` | 30 passed |
| `git status --short` | clean |

### Completeness
Tasks: 9/9. Requirements: 10/10.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Inventor and link questions | Catalogue order; Link written | yes | `fields.ts:121-129`, `serialize.ts:31`; `fields.test.ts`, `serialize.test.ts` |
| Web address check | Accepted; Refused; Posted draft | yes | `web-address.ts:5-8`, `checkAnswer` in `fields.ts`; `fields.test.ts`, `web-address.test.ts`, `save.test.ts` |
| Author of a saved recipe | Given name; No given name; Forged; No usable name | yes | `author.ts:2-10`, `save.ts:54-55`; `author.test.ts`, `save.test.ts` |
| Recipe optional fields | Optional fields kept; Wrong link | yes | `validate.ts:186-188`; `validate.test.ts` |
| Page order | Full recipe | yes | `ricette/[id]/+page.svelte:86-98`; `page.test.ts`, `e2e/recipe-page.spec.ts` |
| Origin and notes | Both present; Both absent | yes | same file; `page.test.ts`, e2e |
| Recipe page text escaping | Texts are text | yes | Svelte text interpolation; `page.test.ts`, e2e |
| Recipe classification columns | Non-integer; Missing column; Unknown course; Existing recipes; First load | yes | `schema.ts`, `0009_add_origin.sql`; `schema.test.ts`, `write.test.ts` |
| Flow of screens | all five | yes | `fields.ts`; `flow.test.ts` |
| Lists in the summary | four automated; one manual | yes (manual one not run) | `screens.test.ts` |

### Quality
The code follows `design.md` and the conventions. The migration only adds three columns. There is no new dependency and nothing out of scope.

### Blocking findings
1. [spec] `openspec/specs/site-add-wizard/spec.md:75` and `:238`
   - **What happens:** these main-spec scenarios require "Domanda 1 di 15", "Domanda 12 di 15" (`lines_grouped`) and "Domanda 14 di 15" (`steps_grouped`). The new `link` screen makes them "1 di 16", "13 di 16" and "15 di 16".
   - **What is expected:** the change's `specs/site-add-wizard/spec.md` should also modify "One question per screen" and "Groups question". It currently modifies only "Flow of screens" and "Lists in the summary", so after archiving the main spec would contradict the code.
   - **How to reproduce:** compare those two lines with `src/lib/add-content/screens.test.ts:53`, `:254` and `:258`, which assert the new numbers and pass.

### Non-blocking notes
- `openspec/specs/site-access/spec.md:68` says sign-in updates the stored name and email. It now also stores the given name, which only the `content-add-save` delta implies.
- `src/lib/server/access/author.ts:8`: `usable(givenName ?? undefined)` could be avoided by letting `usable` accept `null`.
- `isWebAddress` accepts degenerate hosts such as `https://.` and `https://www.`. The spec's "with a host" allows this, and they are harmless as links.

## Iteration 2 — 2026-12-23 — PASS

No blocking findings.

### Alignment
- Proposal, delta specs, design and tasks agree.
- The delta specs replace the main-spec requirements this change makes outdated: page order, origin and notes, escaping, screen counts, columns and the sign-in update.
- No ADR is contradicted.

### Checks run
| Command | Result |
|---|---|
| `openspec validate recipe-origin --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 825/825 passed (80 files) |
| `npm run test:e2e -- e2e/recipe-page.spec.ts e2e/add-wizard.spec.ts` | 30/30 passed |
| `git status --short` | clean |

### Completeness
Tasks: 9/9. Requirements: 14/14.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Inventor and link questions | Catalogue order; link written | yes | `fields.ts:121-128`, `serialize.ts`; `fields.test.ts:49`, `serialize.test.ts:126` |
| Web address check | Accepted; refused; posted draft | yes | `web-address.ts:5`, `fields.ts:231`, `validate.ts:187`; `fields.test.ts:126`, `web-address.test.ts`, `save.test.ts` |
| Author of a saved recipe | Given name; no given name; forged; no usable name | yes | `author.ts`, `save.ts:55`; `save.test.ts:100-112`, `author.test.ts` |
| Recipe optional fields | Kept; wrong link | yes | `validate.ts:186-200`; `validate.test.ts:209,293` |
| Page order | Full recipe | yes | `ricette/[id]/+page.svelte:86-98`; `e2e/recipe-page.spec.ts:162` |
| Origin and notes | Both present; both absent | yes | same file; `page.test.ts:158,168`, `e2e/recipe-page.spec.ts:192` |
| Recipe page text escaping | Texts are text | yes | Svelte interpolation; `page.test.ts:173`, `e2e/recipe-page.spec.ts:153` |
| Recipe classification columns | Non-integer, missing column, unknown course, existing rows, first load | yes | `schema.ts`, `0009_add_origin.sql`; `schema.test.ts:517`, `write.test.ts:92` |
| Who can sign in | Registered user; owner; no invite; same email | yes | `google.ts:55`, `sign-in.ts:45-80`; `access.test.ts:195`, `google.test.ts:56` |
| Flow, lists in summary, one question, progress, groups | Automated scenarios | yes | catalogue-driven flow; `flow.test.ts`, `screens.test.ts`, `wizard.test.ts` |
| Same | Manual scenarios (look and phone, changing a row) | not checked | manual |

### Quality
The code follows `design.md` and the conventions. The migration only adds three columns, there is no new dependency and nothing is out of scope. The docs and the template are updated.

### Blocking findings
None.

### Non-blocking notes
1. `https://www.` passes the check, and `+page.svelte:94` then strips the whole host, leaving a link with no text. `https://.` is also accepted.
2. `new URL().host` shows accented domains in punycode (`xn--…`) as the link text.
3. `.line` and the link have no `overflow-wrap`, so a very long host could overflow at 360px (not checked visually).
4. `"Rossi, Anna"` with no given name signs as `Rossi,`, with the comma.
5. No test covers `inputmode="url"` (`FieldScreen.svelte:185`).
6. The comment at `author.ts:1` is hard to understand.
7. `openspec/specs/invites/spec.md:62` lists only Google id, name and email at registration; `site-access` covers the given name.
8. `docs/agents/chef.md:22` says to set `source` but does not mention `link`: process session.
