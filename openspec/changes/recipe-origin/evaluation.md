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
