# Evaluation: recipe-index-title

## Iteration 1 — 2026-12-10 — PASS

### Alignment
The proposal, design, tasks and the three delta specs (`content-files`, `content-import`, `recipe-schema`) agree with each other. The MODIFIED requirements "Recipe file" and "Recipes" carry over the main-spec text and add only `index_title`. The ADDED requirements "Recipe index key" and "Index title checks" don't duplicate or contradict any existing requirement. They also don't conflict with ADRs 0001–0003: the proposal says the reason for the A–Z dividers goes into ADR 0003 with `card-index`. No `[spec]` findings.

### Checks run
| Command | Result |
|---|---|
| `openspec validate recipe-index-title --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 29 files, 331 tests passed |
| `npm run content:import` | "Content imported: 1 recipe and 3 ingredients." |
| `npm run db:generate` (drift check) | "No schema changes, nothing to migrate"; `git status` clean |
| e2e | not applicable: the change has no UI scenarios |

### Completeness
Tasks: 12/12, all ticked and done. Requirements: 4/4 implemented (Recipe file, Recipe index key, Index title checks, Recipes).

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Recipe file | Complete recipe | ✅ | `validate.ts:153`; `validate.test.ts` "reads a complete recipe" (`indexTitle: 'al pomodoro'`) |
| Recipe file | Minimal recipe | ✅ | `validate.test.ts` "reads a minimal recipe" (`indexTitle: undefined`); `schema.test.ts:217` (`index_title: null`) |
| Recipe file | Decimal quantity | ✅ | unchanged; existing tests pass |
| Recipe index key | Index title given | ✅ | `write.test.ts:164` (`aglio e olio`); `index-key.test.ts:6,17` (key and `A`) |
| Recipe index key | No index title | ✅ | `write.test.ts:164` (null); `index-key.test.ts:10,18` (`Z`) |
| Recipe index key | Accented first letter | ✅ | `index-key.ts:8` (NFD); `validate.test.ts` "accepts accented first letters" (`E`, `O`) |
| Recipe index key | Whole title as index title | ✅ | `validate.test.ts` "accepts the whole title as index title"; `index-key.test.ts:19` (`R`) |
| Recipe index key | Index title trimmed | ✅ | `validate.test.ts` "trims the index title"; `write.test.ts:164` |
| Index title checks | Index title not in the title | ✅ | `validate.ts:136-141`; `validate.test.ts` line 11 error; "database untouched" comes from the general rule (`import.test.ts:44`) |
| Index title checks | Different case or accents | ✅ | `validate.test.ts` "differs in case or accents" (two errors, line 11) |
| Index title checks | Title starting with a digit | ✅ | `validate.ts:142-147`; test on line 1 |
| Index title checks | Index title starting with a digit | ✅ | `expectErrors` matches the exact list, so there is nothing on the title line |
| Index title checks | Title fixed by an index title | ✅ | `validate.test.ts` "accepts numbers written in words…" (`C`) |
| Index title checks | Other first characters | ✅ | `validate.test.ts` `it.each` over the 4 titles, line 1 |
| Index title checks | Numbers in words | ✅ | same test (`Q`) |
| Index title checks | Wrong index title gives one error | ✅ | `validate.ts:136` (the `else if` skips the letter check); exactly one error in the test |
| Index title checks | Empty index title | ✅ | `validate.test.ts` `it.each` "no value" / "blank" |
| Index title checks | Existing content imports | ✅ | `npm run content:import` passes |
| Recipes (schema) | Minimal recipe | ✅ | `schema.test.ts:217` |
| Recipes (schema) | Index title column | ✅ | `schema.test.ts` "stores the index title as written" (migrated DB); `drizzle/0003_add_recipe_index_title.sql` |
| Recipes (schema) | Other scenarios | ✅ | unchanged; existing tests pass |

Edge cases I tried by running the validator directly:
- **Non-text `index_title`:** a number or a list gives the standard text-field error on line 11, with no extra index error.
- **Invalid or empty title together with an `index_title`:** only the title error is reported.
- **Valid `index_title` with an invalid title start:** `4 stagioni pizza` with `index_title: stagioni pizza` gives no error.
- **Inner spaces:** `index_title: Pasta aglio` against the title `Pasta  aglio` (two spaces) is rejected, as the exact rule says.
- **Trimmed index title:** `" e fagioli"` trims to `e fagioli` and is accepted.
- **First characters with no base letter:** `ß`, `Ａ` (fullwidth), `Ø`, `Æ`, `Ł`, `ﬁ` and a leading combining mark all give `undefined`.

### Quality
- The code follows `design.md` exactly: the shared pure module is outside `server/`, `index_title` is stored as written and nullable, and the key and letter are derived, not stored. No library was added. `write.ts` is unchanged.
- The migration holds only `ALTER TABLE \`recipe\` ADD \`index_title\` text;`, and the snapshot and journal are as generated.
- The README and the recipe template are updated. The template example `# index_title: esempio` imports when uncommented (`templates.test.ts`).
- One file changed that `tasks.md` doesn't list: `src/routes/ricette/[id]/page.test.ts` gains `indexTitle: null`. It is needed: the page `Recipe` type comes from the database row, so the type check would fail without it. It doesn't widen the scope.
- No dead code and no duplication.

### Blocking findings
None.

### Non-blocking notes
1. **Two characters pass the letter check that arguably shouldn't** (`index-key.ts:8`). Because the code upper-cases after NFD, `ı` (Turkish dotless i) becomes `I` and `ſ` (long s) becomes `S`. For example, `title: ıspanaklı börek` imports under `I`. This matches `design.md` word for word and is very unlikely in Italian content. It is only borderline against the spec's "a letter with no base letter in A–Z".
2. **Some tests check less than their scenario says**, in `validate.test.ts`, `describe('index title')`:
   - "Index title not in the title" checks only that the title is named, not that `aglio olio` is.
   - "Title starting with a digit" doesn't check the "write numbers in words" part of the message.
   - "Whole title as index title" checks `indexTitle` but not the key or letter (the letter `R` is covered in `index-key.test.ts`).

   The code does produce all of these.
3. **Small wording differences.** The template writes "A-Z" with a hyphen where the task text has "A–Z" with a dash. The README says "numbers in words" tersely, without the example.
