## Iteration 1 — 2026-12-24 — FAIL

### Alignment
The proposal, delta spec, design and tasks agree with each other. The delta spec adds one requirement that neither duplicates nor contradicts `content-files` or the ADRs.

### Checks run
| Command | Result |
|---|---|
| `openspec validate template-comments --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 867/867 passed (85 files) |
| e2e | not run: no file in `e2e/` refers to the templates |
| `git status --short` at the end | clean |

### Completeness
Tasks: 3/3. Requirements: 1/1.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Templates mark the kind of each value | Fixed codes | yes | `content/templates/ingredient.yaml:26,29,38,42`; `templates.test.ts:51-61` |
| | Ids | yes | `ingredient.yaml:23`; `recipe.yaml:45,57,61,63`; `templates.test.ts:51-61` |
| | Italian text | yes | `ingredient.yaml:20,32`; `recipe.yaml:21,25,30,48,54,64,65,78-79`; `templates.test.ts:51-65` |
| | Legend | yes | `ingredient.yaml:15-18`; `recipe.yaml:15-17`; `templates.test.ts:67-73` |

Test paths are under `src/lib/server/content/`.

### Quality
The diff of both templates touches comment lines only. The labels follow `design.md`. There are no runtime or dependency changes and nothing out of scope. One problem is below.

### Blocking findings
1. [behaviour] `content/templates/ingredient.yaml:32`: the kind label is now part of the optional field's example value.
   - **What happens:** `# description: Italian text. A short note about the ingredient.` is both the explanation and the only commented `description` line. The header (lines 6-7) says to remove the `# ` to use an optional field. Doing that gives the description `Italian text. A short note about the ingredient.`. It is valid YAML, so the label would be imported as the ingredient's description.
   - **What is expected:** uncommenting the line gives a clean example value, as before the change. This follows `content-files`, "Templates" (each field is explained with an example) and "Templates import as they are" (optional fields are commented lines holding the field).
   - **How to reproduce:** from the worktree root:
     ```
     node --input-type=module -e "import {readFileSync} from 'node:fs'; import {parse} from 'yaml'; const t=readFileSync('content/templates/ingredient.yaml','utf8').replace('# description: ','description: '); console.log(parse(t).description)"
     ```
     Output: `Italian text. A short note about the ingredient.`
   - **Possible fix:** put the label on its own line above, for example `# Optional. Italian text.`, then `# description: A short note about the ingredient.`. Both stay in the same paragraph, so the current test still finds the label.

### Non-blocking notes
- No test uncomments `description`, so the suite does not catch finding 1.
- `templates.test.ts:64` expects the exact line break between `are` and `# Italian text`. Rewrapping the comment would fail the test without any change in meaning.
- The `ingredients` comment (`recipe.yaml:60`) names no kind for the field itself, only for its sub-fields. It is a container, so I did not treat this as a violation. The requirement's wording, "a template field that takes neither a number nor a web address", could be read to include it.
- `source`, `notes`, `tools`, `origin` and `allergens` have an explanation line that also starts with `# <field>:`, followed by a separate example line. Uncommenting the explanation would put the label into the value or duplicate the key. The pattern predates this change.
