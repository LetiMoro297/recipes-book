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
