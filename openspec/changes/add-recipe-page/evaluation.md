# Evaluation: add-recipe-page

## Iteration 1 — 2026-12-08 — PASS

### Alignment
- The proposal, design, tasks and the seven delta specs agree with each other, with the main specs and with ADR 0003.
- The `site-layout`, `site-urls` and `ingredient-page` deltas drop the "recipe page answers 404" statements.
- No delta duplicates or contradicts an existing requirement. `openspec validate add-recipe-page --strict` reports the change valid.

### Checks run
| Command | Result |
|---|---|
| `openspec validate add-recipe-page --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 25 files, 276 tests passed |
| `npm run test:e2e -- e2e/recipe-page.spec.ts e2e/ingredient-page.spec.ts e2e/home.spec.ts e2e/site.spec.ts` | 43 passed |
| `npm run db:generate` | "No schema changes, nothing to migrate" |
| `git status --short` | clean |

### Completeness
Tasks: 15/15 ticked, and the diff shows each one done. Requirements: all implemented.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Route | Existing recipe, Unknown recipe, Reflects the database, Texts are text | Yes | `+page.server.ts`, `e2e/recipe-page.spec.ts` (tests at lines 106, 114, 250) |
| Page order | Full recipe | Yes | `+page.svelte:49-151`, e2e "the parts come in order" |
| Photo | With a photo, Without a photo | Yes | `PhotoFrame.svelte`, `page.test.ts`, e2e line 154 |
| Photo | Landscape crop (manual) | Manual step | README "Recipe page" |
| Course and diet | Vegan, Vegetarian, Other, Same ingredient on two lines | Yes | `recipeDiet` in `recipe-view.ts:7`, `recipe-view.test.ts`, e2e line 164 |
| Course and diet | Accent colours (manual) | Manual step | README |
| Title and description | Title and description | Yes | `page.test.ts` |
| Difficulty | Levels | Yes | `+page.svelte:59-68`, `page.test.ts`, e2e line 178 |
| Difficulty | Dimming (manual) | Manual step | README |
| Times | Minutes format, Preparation and cooking, No cooking | Yes | `formatMinutes`, unit and component tests |
| Source and notes | Both present, Both absent | Yes | `+page.svelte:79,148` |
| Allergens | Union in EU order, No allergens | Yes | `catalog.ts` allergen union, `orderAllergens`, e2e line 213 |
| Ingredients | Line with quantity and unit, Line parts in order, Line without quantity, Quantity without unit, Quantity format, Unit singular and plural, Plural follows the displayed quantity, Several lines of one ingredient, Ingredient links are served | Yes | `roundQuantity`, `formatQuantity` and `unitText` in `recipe-view.ts`, `recipe-view.test.ts`, `catalog.test.ts`, e2e lines 190, 203, 235 |
| Servings control | Server-rendered default, Limits in the markup | Yes | `+page.svelte:94-124`, `page.test.ts` |
| Servings control | Rescaling, Valid and invalid values, Digits only | Yes | pure functions in `recipe-view.test.ts` |
| Servings control | Controls, Without JavaScript (manual) | Manual step | README |
| Tools | Tools in order, No tools | Yes | `page.test.ts`, `catalog.test.ts` |
| Steps | Steps in order | Yes | `<ol class="steps">` |
| Look | Nothing from outside | Yes | e2e line 219 |
| Look | One definition of the hidden text style | Yes | `app.css.test.ts`, `.sr-only` only in `src/app.css` |
| Look | Look and layout (manual) | Manual step | README |
| Unit plural (schema, import, content) | Stored, invalid, other list, replaced on re-import, starter plurals | Yes | `schema.ts`, `validate.ts`, `write.ts`, `content/units.yaml`, migration `0002_add_unit_plural.sql`, import, validate, write and schema tests |

### Quality
- The code follows `design.md`: pure functions in `recipe-view.ts` with no server imports, `getRecipe` in `catalog.ts`, and the shared styles and `PhotoFrame` extracted. The ingredient page keeps its output and its tests still pass.
- No dead code, no new runtime dependency and nothing outside the scope. The migration is generated and consistent with the schema.

### Blocking findings
None.

### Non-blocking notes
1. `design.md` D5 says the page content is wrapped in `{#key recipe.id}`. The page instead uses writable `$derived` for `servings` and `text` (`+page.svelte:23-24`), which also restart at the new recipe's servings. The behaviour is the same, but the design text and the code differ. I could not test it, because no browser test can click the control; it is only covered by the manual step.
2. `src/lib/server/content/write.ts:36` has a trailing comment ("`plural` is optional: null when absent") that adds little. It could be removed.
3. `+page.svelte:42` packs a nested assignment into one line: `commit = () => (text = String((servings = commitServings(text, servings))))`. It is correct, but harder to read.
