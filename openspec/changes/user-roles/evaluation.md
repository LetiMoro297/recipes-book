## Iteration 1 — 2026-12-23 — PASS

### Alignment
The proposal, delta specs, design and tasks agree with each other and with ADR 0006. The three modified requirements (`site-access`, `cookbook-home`, `site-add-wizard`) replace the matching main-spec ones. I found no other main requirement contradicted or duplicated.

### Checks run
| Command | Result |
|---|---|
| `openspec validate user-roles --strict` | valid |
| `npm run lint` | clean |
| `npm run format:check` | clean |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 771/771 passed (77 files) |
| `npm run test:e2e -- access.spec.ts add-wizard.spec.ts home.spec.ts site-menu.spec.ts` | 35 passed |
| `git status --short` | clean |

### Completeness
Tasks: 9/9. Requirements: all implemented, 9 new and 3 modified.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Levels | Who can add | yes | `session.ts:265`; `session.test.ts` (every level and the owner), e2e `access.spec.ts` |
| Levels | Change at once | yes | `session.ts:247-265`; `session.test.ts` (same token, level changed) |
| Default level | New user | yes | `sign-in.ts:79`; `access.test.ts` |
| Default level | Existing database | yes | `drizzle/0008_add_levels_activity.sql`; `migrate.test.ts` |
| Add pages closed | Every add address | yes | `requireCanAdd` in every load and action; `guard.test.ts`, e2e |
| Add pages closed | Reading | yes | e2e `access.spec.ts`, photo included |
| List of users | Rows | yes | `users.ts:325-336`, `utenti/+page.svelte:641-670`; `utenti/page.test.ts` |
| Changing a level | Change, Refused values | yes | `utenti/+page.server.ts:597-601`; `utenti/page.test.ts` |
| Blocking | Block | yes | `users.ts:370`; `utenti/page.test.ts`, e2e |
| Blocking | Unblock | yes | `users.ts:372`; `utenti/page.test.ts` (see note 2) |
| Only the owner manages | Another user, owner as target, unknown user | yes | `+page.server.ts:560-570`, `users.ts:350-352`; `utenti/page.test.ts` |
| Readable | Names of the controls | yes | `utenti/page.test.ts` |
| Readable | Look (manual) | not run | step added in `docs/manual-steps.md` |
| Sign-ins recorded | Sign-ins, Refused | yes | `session.ts:236`; `access.test.ts` |
| Changes and blocks recorded | Changes, Nothing changed | yes | `users.ts:354-364`; `users.test.ts` |
| Log not shown | Owner's pages, No personal data | yes | e2e `access.spec.ts`, `migrate.test.ts` |
| Blocked users | Open session, New sign-in | yes | `session.ts:264`, `sign-in.ts:68`; existing tests |
| Blocked users | Owner marked as blocked | yes | `access.test.ts`, `session.test.ts` (see note 2) |
| Add button on the home | Markup, Reader, Only on the home | yes | `+page.svelte:160-163`; `page.test.ts`, `home.spec.ts`, e2e |
| Add button on the home | Without JavaScript and by keyboard (manual) | not run | existing manual step |
| Saving is suspended | Complete draft, Any body, Unknown place | yes | `[step]/+page.server.ts:511-514`; `save.test.ts`, `add-wizard.spec.ts` |

### Quality
The code follows `design.md` and the conventions. No dependencies were added and nothing is out of scope. `/utenti` stays within 5 D1 calls: 2 to load and 4 for an action plus the reload.

### Blocking findings
None.

### Non-blocking notes
1. `src/lib/labels.ts:1-2`: two `import type` lines from `./content-codes.ts`; merge `Level` into the first.
2. Two scenarios are only covered in pieces:
   - "Unblock" checks that the old session works again, not a new sign-in.
   - "Owner marked as blocked" never requests `/utenti` over HTTP with a blocked owner.
3. A plain POST by a reader to an `/aggiungi` address with no actions (for example `/aggiungi` itself) should get SvelteKit's 405, not 404. I inferred this and did not run it. Nothing changes and there is no action there, so I don't count it against "every address and action below it".
4. A reader's already open tab may keep showing "+ Aggiungi" after the level is lowered, because the layout data is not reloaded on client-side navigation. This also comes from reading the code. The server still answers 404.

Temporary files: none left
