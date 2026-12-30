## Iteration 1 — 2026-12-29 — FAIL

### Alignment
The proposal, delta specs, design and tasks agree with each other. They don't contradict the main specs or the ADRs. The delta for "Inputs by kind" correctly replaces the "Nessuna scelta disponibile." behaviour. No `[spec]` findings.

### Checks run
| Command | Result |
|---|---|
| `openspec validate list-add --strict` | pass |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | pass, 0 errors and 0 warnings |
| `npm run test:unit` | 1017/1017 pass; vitest also printed a worker termination timeout for `command.test.ts` |
| `npm run test:unit -- src/lib/server/content/command.test.ts` | 5/5 pass |
| `npm run test:e2e -- tests/e2e/add-wizard.spec.ts` | **FAIL**: run 1 had 2 failures, run 2 had 1 (finding 1) |
| `npm run test:e2e -- tests/e2e/edit-recipe.spec.ts` | 5/5 pass |
| `tests/e2e/browser/add-recipe.spec.ts` | not run: browsers can't start in the sandbox |

`git status` was clean after the e2e runs.

### Completeness
Tasks: 10/10. Requirements: 8/9 (see finding 2).

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Altro on the list questions | Which questions | yes | `FieldScreen.svelte` select and `ChoicesInput.svelte`; `screens.test.ts` **misses `unit` and the new ingredient's `category`** |
| | Text screen | yes | `NewEntryScreen.svelte`; `new-entries-wizard.test.ts` "asks the name"; browser e2e |
| Confirming a new entry | Course | yes | `FieldScreen.svelte` `chooseNewEntry`; browser e2e |
| | Tool | yes | same function; **no test with "Pentola" already picked** |
| | Back and wrong names | **no** | finding 2; browser e2e and `checkAnswer` test |
| Cleaned entries | Cleaning | yes | `new-entries.ts:21`; `new-entries.test.ts` |
| Equal entries are reused | Existing entry | yes | `new-entries.ts:34`; `new-entries.test.ts` |
| | Plural of a unit | yes | `new-entries.ts:44`; **only the stored unit is tested** |
| | New entry typed twice | yes (code reading) | `resolveEntry` over `withNewEntries`; **no test** |
| Plural of a new unit | Plural given | yes | `NewEntryScreen.svelte` `leave`; wizard test, browser e2e |
| | Skipped or reused | yes (code reading) | `NewEntryScreen.svelte` `leave`; **no test** |
| Part of the draft | Category of two new ingredients | yes | `FlowPage.svelte`, `EntryPage.svelte`; wizard test, which **doesn't check the summary** |
| | Unused entry | yes | `pruneNewEntries`; wizard test |
| | Damaged draft | yes | `readNewEntries`; wizard test |
| Saved with the content | Recipe with new entries | yes | `write.ts` `entryStatements`; `aggiungi/save.test.ts`, browser e2e |
| | Ingredient and edit | yes | `aggiungi/save.test.ts`, `modifica/save.test.ts` |
| | Refused save | yes | same two files |
| Server does not trust | Added by someone else | yes | `submit.ts` `resolveNewEntries`; `aggiungi/save.test.ts` |
| | Hand-built request | yes | `submit.test.ts` |
| Same id, different name | Taken id | yes | `resolveEntry`; `aggiungi/save.test.ts` |
| Inputs by kind (modified) | Choice, No options | yes | `screens.test.ts` |
| | Several choices, Numbers | yes | unchanged; unit tests pass |

### Quality
The code follows `design.md`: one pure module shared by client and server, and no new dependency, route or schema change. `docs/content.md` is updated.

### Blocking findings
1. **[quality]** `tests/e2e/add-wizard.spec.ts:68`: the e2e test still expects only "Primo" and "Dolce" on the course screen, but the page now also has `["+", "Altro…"]`. CI would fail. The test should expect the new option. To reproduce: `npm run test:e2e -- tests/e2e/add-wizard.spec.ts`, then "serves a screen with its question, hint and the options of the database" fails with `+ Array ["+", "Altro…"]`.

2. **[behaviour]** `src/lib/add-content/FieldScreen.svelte`, the `<select>` with `onchange={touch}`: choosing "Altro…" marks the question as touched, and nothing resets that on return.
   - **What happens:** on a required question with no previous answer (`course`, `category`), "Altro…" then "Precedente" shows "Questa risposta è obbligatoria." even though "Avanti" was never pressed.
   - **Expected:** "Precedente" returns to the question unchanged, with no error.
   - **To reproduce:** on a new recipe, open `course`, choose "Altro…", press "Precedente".
   - **Evidence:** `readInput(course, '', choices)` returns `{ error: 'Questa risposta è obbligatoria.' }`, which I ran. The `touched` path comes from reading the code; I couldn't check it in a browser.
   - **Scope:** tools are not affected, because `ChoicesInput` returns before calling `onchange`. A test should cover this case.

3. **[behaviour]** Parts of these scenarios have no automated test:
   - **Which questions:** `unit` of a line, and `category` of a new ingredient.
   - **Tool:** appending after an already picked "Pentola".
   - **Plural of a unit:** matching the plural of the draft's own new unit.
   - **New entry typed twice:** the whole scenario.
   - **Skipped or reused:** skipping the plural, and no plural question for a reused unit. The branching in `NewEntryScreen.svelte` `leave` has no unit test.
   - **Category of two new ingredients:** the summary naming the category.

### Non-blocking notes
- In the first e2e run, "keeps an added recipe when the site is stopped and started again" also timed out waiting for the server. It passed on the second run, so it looks flaky.
- On some platforms, arrowing through a closed `<select>` with the keyboard fires `change`. Reaching "Altro…" would then open the text screen at once.
- The name and plural screens drop the entry heading (for example "Nuovo ingrediente: …") that the question had.
- `src/lib/add-content/draft-store.ts`: the edited doc comment on `sanitizeDraft` is unevenly wrapped.

Temporary files: none left

## Iteration 2 — 2026-12-29 — FAIL

The only blocking finding is a small quality one: a duplicated helper. I found no behaviour or spec defect.

### Alignment
- Proposal, delta specs, design and tasks agree with each other.
- The `MODIFIED` "Inputs by kind" keeps the main spec's scenarios. It replaces the "Nessuna scelta disponibile." rule, as the proposal says.
- I found no conflict with the other main requirements I searched (draft parser, `readChoices`, refusal of an unknown course).

### Checks run
| Command | Result |
|---|---|
| `openspec validate list-add --strict` | pass |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 94 files, 1022 tests passed |
| `npm run test:e2e -- tests/e2e/add-wizard.spec.ts` | 14 passed |
| `tests/e2e/browser/add-recipe.spec.ts` | **not run** (no browser starts in the sandbox); read only |

`git status` was clean after the checks.

### Completeness
Tasks: 10/10. Requirements: 10/10 (9 in `list-entries`, 1 modified in `site-add-wizard`).

### Scenarios
Short names: `NE` = `src/lib/add-content/new-entries.ts`, `FS` = `FieldScreen.svelte`, `NES` = `NewEntryScreen.svelte`, `ne.test` = `new-entries.test.ts`, `wiz.test` = `new-entries-wizard.test.ts`, `browser` = `tests/e2e/browser/add-recipe.spec.ts:121`.

| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Altro on the list questions | Which questions | yes | `FS:185,208`; `screens.test.ts:115`, `wiz.test:152` |
| | Text screen | yes | `NES`; `wiz.test:36` |
| Confirming a new entry | Course | yes | `FS:128`; `browser` |
| | Tool | yes | `FS:128-133`; `wiz.test:160`, `browser` |
| | Back and wrong names | yes | `NES:50`, `FS:123`; `wiz.test:47`, `browser` |
| Cleaned entries | Cleaning | yes | `NE:21`; `ne.test:20` |
| Equal entries are reused | Existing entry | yes | `NE:34`; `ne.test:28` |
| | Plural of a unit | yes | `NE:34`; `ne.test:33`, `wiz.test:197` |
| | New entry typed twice | yes | `NE:60`; `wiz.test:201` |
| Plural of a new unit | Plural given | yes | `NE:68`; `wiz.test:90`, `browser` |
| | Skipped or reused | yes | `NES:50`; `wiz.test:186` |
| Part of the draft | Category of two new ingredients | yes | `NE:94`; `wiz.test:101` |
| | Unused entry | yes | `NE:172`; `wiz.test:57` |
| | Damaged draft | yes | `NE:123`; `wiz.test:75`, `ne.test:69` |
| Saved with the content | Recipe with new entries | yes | `write.ts:51`; `aggiungi/save.test.ts:535`, `browser` |
| | Ingredient and edit | yes | `write.ts:51`; `aggiungi/save.test.ts:553`, `modifica/save.test.ts:237` |
| | Refused save | yes | `aggiungi/save.test.ts:577`, `modifica/save.test.ts:243` |
| Server does not trust them | Added by someone else | yes | `submit.ts:62`; `aggiungi/save.test.ts:563` |
| | Hand-built request | yes | `submit.ts:62`; `submit.test.ts:284,302` |
| Same id, different name | Taken id | yes | `NE:34`; `aggiungi/save.test.ts:535` |
| Inputs by kind | Choice / No options | yes | `FS:208`; `screens.test.ts:87,111` |
| | Several choices / Numbers | yes | `screens.test.ts:97,72` |

### Quality
The code follows `design.md`: one pure module for the rules, `withNewEntries` applied by the hosts, and the server resolving entries before it parses. It adds no dependency and changes nothing out of scope. The one exception is below.

### Blocking findings
1. [quality] `src/lib/add-content/new-entries.ts:108`: the change adds a third identical copy of the `isRecord` type guard.
   - **Other copies:** `src/lib/add-content/draft-store.ts:79` and `src/lib/server/add-content/submit.ts:35`.
   - **Expected:** one exported definition, imported where needed (no duplicated functionality).
   - **Reproduce:** `grep -rn "const isRecord" src`.

### Non-blocking notes
- `draft-store.ts` `sanitizeDraft` keeps a well-formed new entry even if no answer uses it, for example when the answer that used it was dropped as damaged. It goes at the next screen left, and the server ignores it at save.
- If someone else saves an entry with the same name but a different id, the wizard lists that name twice until the save. The save then reuses the stored one.
- "Precedente" on the text screens, and picking a new entry back into the question, are tested only by the browser test, which CI runs. `wiz.test:160` rebuilds the steps of `chooseNewEntry` instead of exercising it.

Temporary files: none left

## Iteration 3 — 2026-12-29 — FAIL

The only blocking finding is in the specs. I found no defect in the code.

### Alignment
`openspec validate list-add --strict` passes, and proposal, design, tasks and delta specs agree with each other. Two requirements in the main specs, which the change does not modify, contradict the new behaviour (finding 1). I read ADR 0005 and 0009 and the related parts of the main specs, not every ADR or spec in full.

### Checks run
| Command | Result |
|---|---|
| `openspec validate list-add --strict` | pass |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 1020/1022; the 2 failures were 5 s timeouts in `src/githooks.test.ts` and `src/lib/server/db/migrate.test.ts`, run alongside the other checks |
| `npm run test:unit -- <those two files>` | 16/16 pass |
| `npm run test:e2e -- tests/e2e/add-wizard.spec.ts` | 14/14 pass |
| `npm run test:e2e -- tests/e2e/edit-recipe.spec.ts` | 5/5 pass |
| `npm run test:browser` | not run (does not run in the agents' sandbox); I only read the new test |

`git status` is clean.

### Completeness
Tasks: 10/10. Requirements: 10/10 (9 added, 1 modified).

### Scenarios
Test files without a path are in `src/lib/add-content/`.

| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Altro | Which questions | yes | `FieldScreen.svelte:208`, `ChoicesInput.svelte`; `screens.test.ts`, `new-entries-wizard.test.ts:152` |
| Altro | Text screen | yes | `NewEntryScreen.svelte`; `new-entries-wizard.test.ts:36` |
| Confirming | Course | yes | `FieldScreen.svelte:128`; `new-entries-wizard.test.ts:65`, `tests/e2e/browser/add-recipe.spec.ts` |
| Confirming | Tool | yes | `new-entries.ts` `withPicked`; `new-entries-wizard.test.ts:160` |
| Confirming | Back and wrong names | yes | `NewEntryScreen.svelte` `leave`; `new-entries-wizard.test.ts:47`, browser test |
| Cleaned | Cleaning | yes | `new-entries.ts:23`; `new-entries.test.ts:20` |
| Reused | Existing entry | yes | `new-entries.ts:36`; `new-entries.test.ts:28` |
| Reused | Plural of a unit | yes | same; `new-entries.test.ts:33`, `new-entries-wizard.test.ts:197` |
| Reused | Typed twice | yes | `new-entries-wizard.test.ts:201` |
| Plural | Plural given | yes | `new-entries.ts:70`; `new-entries-wizard.test.ts:90` |
| Plural | Skipped or reused | yes | `new-entries-wizard.test.ts:186` |
| Draft | Category of two new ingredients | yes | `new-entries.ts:96`; `new-entries-wizard.test.ts:101` |
| Draft | Unused entry | yes | `new-entries.ts:171`; `new-entries-wizard.test.ts:57` |
| Draft | Damaged draft | yes | `new-entries.ts:122`; `new-entries-wizard.test.ts:75` |
| Saved | Recipe with new entries | yes | `server/content/write.ts` `entryStatements`; `routes/aggiungi/save.test.ts`, browser test |
| Saved | Ingredient and edit | yes | `server/add-content/save.ts:120`; `routes/aggiungi/save.test.ts`, `routes/modifica/save.test.ts` |
| Saved | Refused save | yes | same two files |
| Server | Added by someone else | yes | `server/add-content/submit.ts` `resolveNewEntries`; `routes/aggiungi/save.test.ts` |
| Server | Hand-built request | yes | same; `server/add-content/submit.test.ts` |
| Same id | Taken id | yes | `new-entries.ts:36`; `new-entries.test.ts:42`, `routes/aggiungi/save.test.ts` |
| Inputs by kind | Choice, several, numbers, no options | yes | `screens.test.ts` |

### Quality
The code follows `design.md` and the conventions. It adds no dependency and no schema change, and `isRecord` now has one definition. I found no dead code and no changes outside the scope. `docs/content.md` is updated.

### Blocking findings
1. **[spec]** `openspec/specs/site-add-wizard/spec.md:170-171` and `:469-470`: two existing requirements contradict the change, and its delta does not modify them.
   - **"A stored draft is not trusted":** the draft "SHALL keep only" the catalogue keys and, for a recipe, the groups answers, list entries, `new_ingredients` and `ingredient_drafts`. `new_entries` is not listed. `src/lib/add-content/draft-store.ts` `sanitizeDraft` now keeps it for both kinds, as the new "New entries are part of the draft" requirement demands.
   - **"The recipe draft is validated again on the server":** the parser "keeps only the catalogue's keys" and checks them "with the database's options". `src/lib/server/add-content/submit.ts` now also reads `new_entries` and accepts ids that are only in it.
   - **Expected:** `specs/site-add-wizard/spec.md` in the change also has `MODIFIED` entries for both requirements, covering `new_entries` and the extended options. Otherwise the main specs will contradict `list-entries` after archive.
   - **Reproduce:** compare those lines with `openspec/changes/list-add/specs/list-entries/spec.md`, requirements "New entries are part of the draft" and "The server does not trust new entries".

### Non-blocking notes
- A new unit's plural may have no letters or digits (`!!!` is accepted). The spec only restricts the name.
- The wiring of "Altro…" in the components (opening the text screen, returning with the entry chosen, "Precedente") is tested only by the browser test. It should be confirmed green in CI.

Temporary files: none left

## Iteration 4 — 2026-12-29 — FAIL

I found no functional defect. The change fails because some spec scenarios have no automated test.

### Alignment
No findings. The proposal, design, delta specs and tasks agree. The delta specs replace the main requirement that showed "Nessuna scelta disponibile.", and the modified requirements keep their earlier scenarios.

### Checks run
| Command | Result |
|---|---|
| `openspec validate list-add --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 97 files, 1070 tests passed |
| `npm run test:e2e -- tests/e2e/add-wizard.spec.ts` | 14 passed |
| `npm run test:e2e -- tests/e2e/edit-recipe.spec.ts` | 5 passed |
| `npm run test:e2e -- tests/e2e/edit-ingredient.spec.ts` | 4 passed |
| `npm run test:browser -- tests/e2e/browser/add-recipe.spec.ts` | **not verified**: 8 failed, at least partly because browser executables are missing in this worktree. `docs/conventions.md` says no browser starts in the agents' sandbox. I checked the new test by reading it only. |

`git status` is clean.

### Completeness
Tasks: 11/11. Requirements: 19/19.

### Scenarios
Paths are under `src/`. "NE" is `lib/add-content/new-entries.ts`, "NEt" its test, "NWt" `lib/add-content/new-entries-wizard.test.ts`, and "BR" `tests/e2e/browser/add-recipe.spec.ts` (not run here).

| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Altro on the list questions | Which questions | yes | `FieldScreen.svelte`, `ChoicesInput.svelte`; `screens.test.ts`, NWt:152 |
| | Text screen | yes | `NewEntryScreen.svelte`; NWt:36, BR |
| Confirming a new entry | Course | yes | `FieldScreen.svelte` (`chooseNewEntry`); BR |
| | Tool | yes | NE `withPicked`; NWt:160 |
| | Back and wrong names | yes | `NewEntryScreen.svelte` (`leave`); NWt:47, BR |
| Cleaned entries | Cleaning | yes | NE:22; NEt:20 |
| Equal entries reused | Existing entry, Plural of a unit | yes | NE:35; NEt:28, 33; NWt:197 |
| | New entry typed twice | yes | NWt:201 |
| Plural of a new unit | Plural given, Skipped or reused | yes | NE:61-72; NWt:90, 186 |
| Part of the draft | Category of two new ingredients, Unused entry, Damaged draft | yes | NE:95-175, `draft-store.ts`; NWt:56, 75, 101 |
| Saved with the content | Recipe, Ingredient and edit, Edited ingredient, Refused save | yes | `server/content/write.ts`, `server/add-content/save.ts`; `routes/aggiungi/save.test.ts`, `routes/modifica/save.test.ts`, `save-ingredient.test.ts` |
| Server does not trust | Added by someone else, Hand-built request | yes | `server/add-content/submit.ts`; `submit.test.ts`, `save.test.ts` |
| Same id, different name | Taken id | yes | NE:49-54; NEt:47, `routes/aggiungi/save.test.ts` |
| Inputs by kind | Choice, No options | yes | `screens.test.ts`, `add-wizard.spec.ts` |
| Routes of the flow | A new entry of the draft | yes | `FlowPage.svelte`; NEt:57 |
| One question per screen | A new entry's text screen | yes, by reading | **no test** of the progress line, address or title (finding 1) |
| Back keeps the answers | Back from a new entry | yes | `NewEntryScreen.svelte`; BR (add flow) |
| Stored draft not trusted | New entries kept | yes, by reading | **no test** (finding 3) |
| Server parser | New entries read | yes | `submit.test.ts`, `save.test.ts:234` |
| Draft model | Draft with a new entry | yes, by reading | **no test** (finding 3) |
| Answers and light checks | Name of a new entry | yes | `fields.ts`; NWt:47 |
| Return to the summary (recipe edit) | Back from a new entry | yes, by reading | **no test** (finding 2) |
| Same ingredient screens (ingredient edit) | Back from a new category | yes, by reading | **no test** (finding 2) |

### Quality
The code follows `design.md`. The rules for new entries are in one module, `isRecord` is now shared instead of duplicated, there are no new dependencies, and `docs/content.md` is updated.

### Blocking findings
1. [behaviour] `openspec/changes/list-add/specs/site-add-wizard/spec.md:52` — "A new entry's text screen" requires no progress line, and the address and page title of the question. No test asserts any of these: NWt:36-45 checks only the heading, input and buttons, and BR checks only headings. Each scenario needs an automated test. To reproduce: read those two tests; neither mentions "Domanda", the URL or the title.
2. [behaviour] `openspec/changes/list-add/specs/recipe-edit/spec.md:18` and `specs/ingredient-edit/spec.md:14` — "Back from a new entry" and "Back from a new category" say that in an edit "Precedente" returns to the question, not the summary. No test goes through a new entry's screen in an edit. `tests/e2e/browser/edit-recipe.spec.ts` and `edit-ingredient.spec.ts` are unchanged and do not mention "Altro". BR covers only the add flow. To reproduce: `grep -rn "Altro" tests/e2e/browser` matches only `add-recipe.spec.ts`.
3. [behaviour] `src/lib/add-content/draft-store.ts:39-41` — "New entries kept" (`site-add-wizard/spec.md:94`) and "Draft with a new entry" (`content-add-core/spec.md:14`) concern an **ingredient** draft with a new category. No test loads one and finds the entry kept. The only ingredient case, NWt:75, expects every entry to be dropped. Moving the `kind !== 'recipe'` return back above these lines would lose the category on reload, and by reading the tests none would fail.

### Non-blocking notes
- `FieldScreen.svelte`, the `<select>` setter: on browsers where arrow keys on a closed `<select>` fire `change`, moving down to "Altro…" with the keyboard opens the text screen at once. I did not try this in a browser.
- `NewEntryScreen.svelte` (`leave`): "Precedente" on the plural screen discards the typed plural. The spec only says it returns to the name.
- `draft-store.ts`: `sanitizeDraft` keeps well-formed entries that no answer uses, for example after it drops a unit without a quantity. The next screen left prunes them.
- The browser tests still need a run by the human or in CI.


## Iteration 5 — 2026-12-29 — PASS

### Alignment
The proposal, the five delta specs, design and tasks agree with each other. I found no conflict with the ADRs or with the main specs. The only old sentence that conflicts ("Nessuna scelta disponibile.") is replaced by the modified "Inputs by kind" requirement.

### Checks run
| Command | Result |
|---|---|
| `openspec validate list-add --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 1075/1075 pass. A first run, in parallel with the other checks, had one timeout in `src/githooks.test.ts` |
| `npm run test:e2e -- tests/e2e/add-wizard.spec.ts` | 14 passed |
| `npm run test:e2e -- tests/e2e/edit-recipe.spec.ts tests/e2e/edit-ingredient.spec.ts` | passed |
| Browser tests (`tests/e2e/browser/`) | **not run**: browsers do not start in the sandbox. CI runs them |
| Probe of name resolution and malformed `new_entries` | behaves as specified |

`git status` is clean.

### Completeness
Tasks: 11/11. Requirements: 19/19.

### Scenarios
Paths are under `src/lib/add-content/` unless they start with `src/`. Tests: **W** = `new-entries-wizard.test.ts`, **N** = `new-entries.test.ts`, **S** = `src/routes/aggiungi/save.test.ts`, **P** = `src/lib/server/add-content/submit.test.ts`.

| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Altro on the list questions | Which questions; Text screen | yes | `FieldScreen.svelte:208`, `ChoicesInput.svelte:68`; `screens.test.ts`, W |
| Confirming a new entry | Course; Tool; Back and wrong names | yes | `NewEntryScreen.svelte`, `fields.ts` (`entryName`); W, `new-entry-screen.test.ts`, browser `add-recipe` |
| Cleaned entries | Cleaning | yes | `new-entries.ts:22`; N |
| Equal entries reused | Existing; Plural of a unit; Typed twice | yes | `new-entries.ts:35`; N, W |
| Plural of a new unit | Given; Skipped or reused | yes | `new-entries.ts:61`; W |
| Part of the draft | Two new ingredients; Unused; Damaged | yes | `new-entries.ts:95`, `:121`, `:170`, `draft-store.ts`; W, N |
| Saved with the content | Recipe; Ingredient and edit; Edited ingredient; Refused | yes | `write.ts`, `save.ts:142`, `:251`; S, `src/routes/modifica/save*.test.ts` |
| Server does not trust them | Added by someone else; Hand-built | yes | `submit.ts` (`resolveNewEntries`); S, P |
| Same id, different name | Taken id | yes | `new-entries.ts:35`; S, N |
| Draft model | Draft with a new entry | yes | `draft.ts`; `draft.test.ts` |
| Answers and light checks | Name of a new entry | yes | `fields.ts`; W |
| Inputs by kind | Choice; No options | yes | `FieldScreen.svelte:208`; `screens.test.ts`, `add-wizard.spec.ts` |
| Routes of the flow | A new entry of the draft | yes | `FlowPage.svelte`, `EntryPage.svelte`; W |
| One question per screen | A new entry's text screen | yes | `NewEntryScreen.svelte`; `new-entry-screen.test.ts`, browser `add-recipe` |
| Back keeps the answers | Back from a new entry | yes | `NewEntryScreen.svelte`; `new-entry-screen.test.ts` |
| Stored draft not trusted | New entries kept | yes | `draft-store.ts`; W |
| Validated again on the server | New entries read | yes | `submit.ts`; P |
| Same ingredient screens (edit) | Back from a new category | yes | `FieldScreen.svelte`; browser `edit-ingredient` (not run here) |
| Return to the summary (edit) | Back from a new entry | yes | `FieldScreen.svelte`; browser `edit-recipe` (not run here) |

The unchanged scenarios of the modified requirements still pass in the unit and e2e runs. I did not run the manual scenarios.

### Quality
The code follows `design.md`: one pure module for the rules, the same module on client and server, and entries written in the same batch before the content that uses them. It adds no dependency and no schema change. `isRecord` is now shared, `noOptionsLabel` is removed and `docs/content.md` is updated. I found nothing outside the scope.

### Blocking findings
None.

### Non-blocking notes
1. **Plural lost on "Precedente"** (`NewEntryScreen.svelte:52`, `:69`): a typed plural is gone after going back to the name and forward again. "Back keeps the answers" says a valid answer on the screen being left is kept. It is unclear whether this covers the new-entry screens, because the name is meant to be discarded on "Precedente". The spec could say so.
2. **Shadowed name** (`FieldScreen.svelte:128`): the `entry` parameter of `chooseNewEntry` hides the screen's `entry` (line 53).
3. **Hidden stored entry** (`new-entries.ts:95`): if someone else adds an entry with the same id as one in the draft (such as "Q.b." against "Q b"), that draft no longer offers the stored one. The code comment says this is intended, and the save gives the new entry another id. I read this in the code and did not run it.

Temporary files: none left

Note (Orchestrator): the browser tests of the three changed flows were run by the human at c233aa3: 32 passed.
