## Iteration 1 — 2026-12-29 — FAIL

The only blocking finding is in the specs: one main spec still states the old ordering. The code passes every check I ran.

### Alignment
- The proposal, design, tasks, delta specs and ADR 0013 agree with each other.
- One main-spec requirement is contradicted and has no delta (blocking finding 1).

### Checks run
| Command | Result |
|---|---|
| `openspec validate list-manage --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 99 files, 1110 tests passed |
| `npm run test:e2e -- tests/e2e/manage-lists.spec.ts` | 2 passed |
| `npm run test:e2e -- tests/e2e/site-menu.spec.ts` | 5 passed |
| `tests/e2e/browser/manage-lists.spec.ts` | not run (no browser in the sandbox); passes lint and types, and I read it |
| `git status --short` | clean |

### Completeness
Tasks: 14/14. Requirements: 18/18 implemented.

### Scenarios
"T" is `src/routes/gestione/lists.test.ts`; "lists" is `src/lib/server/lists.ts`.

| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Only the owner | Another user; Owner | yes | `requireOwner` in both `+page.server.ts`; T:138, `manage-lists.spec.ts:28` |
| Management page | Rows; Order; Empty list | yes | lists:79-111, `gestione/+page.svelte:44-86`; T:164, T:206 |
| Page of an entry | Unit; Other list; Unknown | yes | `[id]/+page.svelte:43-69`; T:151, T:223 |
| Renaming | Tool; Plural; Case or accents; Old name free | yes | lists:139-177; T:233, T:250, T:524 |
| Refused names | Wrong names | yes | lists:153-158; T:257 |
| No duplicates | Equal name; Plural of another unit | yes | `new-entries.ts:58`; T:270 |
| Confirmation | Unused; Used; Nothing to replace it | yes | `[id]/+page.svelte:72-115`; T:309, T:318, T:339 |
| Delete unused | Deleted; Deleted twice | yes | lists:183-246; T:349, T:524 |
| Replace or merge | Units; Category and course; Both tools; Failed write | yes | lists:203-245; T:360, T:380, T:427 |
| Replacement checked | Used in the meantime; Wrong replacement | yes | lists:191-199; T:394, T:401 |
| Reordering | Move; After a deletion; Nothing to move | yes | lists:252-270; T:440-469, `manage-lists.spec.ts:60` |
| Open drafts | Entry gone; Renamed or another gone | yes | parsers in `submit.ts`; T:485, T:516 |
| Readable pages | Names of the controls; Look (manual) | yes / manual | T:191; `docs/manual-steps.md` step 12 |
| Activity log | Renamed, merged, deleted; Nothing recorded | yes | lists:121-136; T:233, T:250, T:349, T:380, T:440 |
| Back button | Management pages | yes | `urls.ts:43`; `urls.test.ts:49` |
| Back button | Other parent scenarios; manual ones | yes / manual | unchanged, unit tests pass |
| Browser flow | Move, rename, merge; No overflow | test written, not run | `tests/e2e/browser/manage-lists.spec.ts` |
| Menu: current page | Current entry; from the path | yes | `site-menu.test.ts:8,17`; `site-menu.spec.ts` |
| Menu: drawer content | On every page; Owner | yes | `site-menu.ts`; `SiteMenu.test.ts:41`, `site-menu.spec.ts:71` |

### Quality
The code follows `design.md` and the conventions. It adds no dependency, has no dead code and changes nothing outside the scope. The second copy of the confirmation popover is the one `design.md` allows until `ingredient-delete` is merged.

### Blocking findings
1. [spec] `openspec/specs/content-add-core/spec.md:71`
   - **What happens:** "Choices from the database" says `readChoices` returns courses and categories "in their file order". This change lets the owner reorder them (`list-management`, "Reordering courses and categories") and adds an id tie-break (`choices.ts:10`). No delta spec modifies the requirement.
   - **What is expected:** a `MODIFIED` delta for `content-add-core` saying the order is the stored one (position, then id), and `content-add-core` listed among the modified capabilities in `proposal.md`.
   - **How to reproduce:** press "Giù" on the first course. The wizard then offers an order that differs from the file order (T:440).

### Non-blocking notes
- **Deleted entry in a reopened draft** (found by reading, not run in a browser):
  - A deleted tool or course appears as its raw id, because of the fallbacks in `ChoicesInput.svelte:29` and `wizard.ts:166`.
  - A deleted unit disappears from the line's text (`wizard.ts:174-180`).
  - The save is still refused, and the stale tool can be removed with ✕.
- **Move direction** (`gestione/+page.server.ts:17`): `direction=toString` or `constructor` finds an inherited property. By reading the code, it answers 200 and changes nothing instead of 400.
- **Refused deletion not explained:** `[id]/+page.svelte:72-75` hides `deleteError` when the entry is now used and is the only one in its list. The explanatory note is shown instead.
- **Untested cases:** no test saves a draft that names a deleted unit or course. The scenarios only require the tool case, and category is also tested.
- **Small duplications:**
  - `gestione/+page.svelte:55` hardcodes which lists are ordered, which `lists.ts` already defines (`isOrdered`).
  - `saveEntryLabel` repeats the text of `saveLevelLabel` ("Salva").

Temporary files: none left

## Iteration 2 — 2026-12-30 — PASS

### Alignment
The proposal, the delta specs, the design, the tasks and ADR 0013 agree. I found no delta that contradicts or duplicates a requirement in the main specs I searched. `list-entries` still holds: new courses and categories take `max(position) + 1`, so they go last even after a deletion leaves gaps (`src/lib/server/content/write.ts:94`).

### Checks run
| Command | Result |
|---|---|
| `openspec validate list-manage --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 1152/1152 passed (100 files) |
| `npm run test:e2e -- tests/e2e/manage-lists.spec.ts` | 2/2 passed |
| `npm run test:e2e -- tests/e2e/site-menu.spec.ts` | 5/5 passed |
| Browser tests | **not run** (no browser starts in the sandbox); `tests/e2e/browser/manage-lists.spec.ts` checked by lint, types and reading |
| `git status --short` | clean |

### Completeness
Tasks: 14/14. Requirements: 21/21 (14 in `list-management`, 7 in the other six deltas).

### Scenarios
`L` = `src/routes/gestione/lists.test.ts`, `S` = `src/lib/server/lists.ts`, `P` = `src/routes/gestione/[list=entryList]/[id]/+page.svelte`, `E` = `tests/e2e/manage-lists.spec.ts`.

| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Only the owner | Another user / Owner | yes | `+page.server.ts:8,14`, `[id]/+page.server.ts:8,17,30`; L:139, E:28 |
| Management page | Rows / Order / Empty list | yes | S:85-120; L:165, L:207 |
| Deleted ingredients | Some deleted / All deleted | yes | S:85-101; L:441, L:451 |
| Page of an entry | Unit / Other list / Unknown | yes | S:124; L:224, L:152, E:28 |
| Renaming | Tool / Plural / Only case or accents / Old name free | yes | S:149-187; L:234, L:251, L:567 |
| Refused names | Wrong names | yes | S:159-171; L:258 |
| No duplicates | Equal name / Plural of another unit | yes | `new-entries.ts:58`; L:271 |
| Confirmation | Unused / Used / Nothing to replace | yes | P:62-95; L:309, L:319, L:340 |
| Delete unused | Deleted / Deleted twice | yes | S:193-256; L:350 |
| Replace or merge | Units / Category and course / Deleted ingredient / Both tools / Failed write | yes | S:215-255; L:361, L:458, L:381, L:390, L:428 |
| Server checks replacement | Used in the meantime / Wrong replacement | yes | S:201-210; L:402, L:395 |
| Reordering | Move / After a deletion / Nothing to move | yes | S:262-280; L:483, L:494, L:503, E:49 |
| Open drafts | Entry gone / Renamed or another gone | yes | L:528, L:544, L:559 |
| Readable pages | Names of the controls | yes | L:192 |
| Readable pages | Look (manual) | manual | `docs/manual-steps.md`, step 14 |
| `activity-log` | Renamed, merged, deleted / Nothing recorded | yes | S:131-145; L:234, L:350, L:381, L:251, L:402, L:483 |
| `back-button` | Parent of the management pages | yes | `urls.ts`; `urls.test.ts` |
| `browser-tests` | Move, rename, merge / No overflow | written, not run | `tests/e2e/browser/manage-lists.spec.ts:10` |
| `content-add-core` | Read from the database / Stored order / Options | yes | `choices.ts:21`; `choices.test.ts` |
| `site-menu` | Current entry / Drawer content | yes | `site-menu.ts`; `site-menu.test.ts`, `SiteMenu.test.ts`, `tests/e2e/site-menu.spec.ts:71` |
| `yaml-backup` | Every field / Same content | yes | `export.ts:18-19`; `backup.test.ts` |

The scenarios of the modified requirements that the change leaves as they were still pass in the unit suite, apart from the manual ones.

### Quality
The code follows `design.md` and the conventions. There are no new dependencies, no migration and no changes outside the scope. `docs/content.md` and `docs/manual-steps.md` are updated.

### Blocking findings
None.

### Non-blocking notes
1. `P:62-65`: an unused entry that is the only one of its list can become used after its page is opened. Confirming then answers 400, but the page shows only `onlyEntryNote`; `deleteError` is rendered in the other branch. The note does explain the refusal, in Italian.
2. `src/routes/gestione/+page.svelte`: the template hardcodes `courses` and `categories` as the ordered lists, while `S` derives this from `position` (`isOrdered`). The same fact is kept in two places.
3. The "Plural" scenario of renaming is tested on the stored values (L:234), not on the rendered recipe line ("2 spicchi", "2 fetta").

Temporary files: none created by me directly; `git status` is clean. The shared `$TMPDIR` holds tool caches (`node-compile-cache`, `playwright-transform-cache-501`, `tsx-501`) that the check runs may have written to. I left them, as other sessions may be using them.
