## Iteration 1 — 2026-12-20 — PASS

### Alignment
- The proposal, the delta spec (`card-index`, ADDED "Divider tab position"), the design and the tasks agree. The spec's rule is `index / 25` of `divider width − tab width`, and `design.md` gives the same rule through `margin-left: p × 100%` plus `translate: p × −100%`.
- The delta spec adds a new requirement and does not contradict the main `card-index` requirements. The fixed order and number of dividers is unchanged.
- The proposal's Impact says "no … e2e … change", but `e2e/card-index.spec.ts:17` changed. See the non-blocking notes.

### Checks run
| Command | Result |
|---|---|
| `openspec validate schedario-letter-offsets --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 45 files, 491 tests pass |
| `npm run test:e2e -- e2e/card-index.spec.ts` | 6/6 pass |
| `git status` after the checks | clean |

### Completeness
Tasks: 5/5, each one actually done. Requirements: 1/1 implemented.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Divider tab position | Fraction of each letter | Yes | `dividerPosition` in `src/lib/card-index.ts:10`. The page sets `style="--p: …"` on each divider at `src/routes/schedario/+page.svelte:91`. Test: `page.test.ts:78` checks 26 positions, `A` = 0, `N` ≈ 13/25, `Z` = 1 and steps of 1/25. |
| Divider tab position | Other letter | Yes | `card-index.ts:11` returns 0 for index < 0. Test: `card-index.test.ts` "is 0 for a character that is not in A–Z" (`#`, empty string, `a`). |
| Divider tab position | Tabs spread across the divider (manual) | Satisfied by code, not run in a browser | CSS at `+page.svelte:158-161`. A percentage margin refers to the containing block (the divider). A percentage `translate` refers to the tab itself. The net left edge is `p·W − p·w`. Manual step added to `README.md`. |
| Divider tab position | Follows the width (manual) | Satisfied by code, not run in a browser | Pure CSS with no JavaScript measuring, so it follows resizes. Manual step added to `README.md`. |

### Quality
- The code follows `design.md`. It has no pixel or percent maximum, and `.box ol a` (the recipe tabs) is untouched. The test `page.test.ts:120` checks that the recipe tabs carry no `style`. There is no dead code or new dependency.
- The `e2e/card-index.spec.ts` and `page.test.ts` regexes were widened to `class="divider"[^>]*>`. This was necessary because the divider now carries a `style` attribute.
- Both manual scenarios depend on how a browser lays out the tab, so they are checked by reading the CSS only. A headless Chromium launch failed in this sandbox. The Z tab's layout box overflows its line, but `translate` pulls it back inside; overflow is computed from the transformed box, so no sideways scroll is expected. The human should confirm this with the new README manual steps.

### Blocking findings
None.

### Non-blocking notes
1. `proposal.md:30` says "No … e2e … change", but `e2e/card-index.spec.ts:17` was edited (regex only). The edit is needed and harmless, but the proposal and `tasks.md` do not mention it.
2. The new README sentence at `README.md:26` makes an already long line longer. It would read better in its own sentence or paragraph.
3. A server started by the Evaluator on port 4599 (`npm start`) could not be stopped from its sandbox.
