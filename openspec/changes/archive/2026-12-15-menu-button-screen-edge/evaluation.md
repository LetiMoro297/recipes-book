## Iteration 1 — 2026-12-15 — PASS

### Alignment
- `proposal.md`, `design.md`, `tasks.md` and the delta spec (`specs/site-menu/spec.md`) agree. The delta modifies only the requirement "Menu button and drawer on every page" and adds the scenario "Button at the screen edge (manual)". The other scenarios of that requirement are unchanged.
- No contradiction with the main spec `site-menu`, nor with `site-layout` "Site header and identity". Site name link and home behaviour are unchanged. No ADR is affected.
- Task 2.1 says the README bullet covers "a page with the name and on the home". The delta scenario matches it.

### Checks run
| Command | Result |
|---|---|
| `openspec validate menu-button-screen-edge --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 38 files, 385 tests pass |
| `npm run test:e2e -- e2e/site-menu.spec.ts e2e/home.spec.ts e2e/site.spec.ts` | 16/16 pass |
| `git status --short` | clean |

### Completeness
Tasks: 4/4. Requirements: 1/1 (the modified requirement).
- 1.1: `src/routes/+layout.svelte:10-19` no longer has the `div.page` wrapper.
- 1.1: The grid (`auto 1fr auto`, `align-items`, `gap`), border, padding and `text-align: center` are now on `header` (`+layout.svelte:24-32`). The spacer is kept and the style comment is updated.
- 1.1: `SiteMenu.svelte` and `src/app.css` are untouched (the diff lists only `+layout.svelte`, `README.md` and the change artifacts).
- 2.1: The README bullet "Button at the screen edge" is in "Manual steps", "Menu" (`README.md:167-168`).

### Scenarios
| Requirement | Scenario | Satisfied | Evidence |
|---|---|---|---|
| Menu button and drawer on every page | On every page | yes | The button and `nav` stay inside `header`, before the name link (`+layout.svelte:11-14`). e2e `site-menu.spec.ts:49` passes. |
| Menu button and drawer on every page | On the home | yes | The `{#if page.route.id !== '/' \|\| page.error}` condition is unchanged. e2e `site-menu.spec.ts:55` and `home.spec.ts:24` pass. |
| Menu button and drawer on every page | One definition | yes | The layout still renders only `SiteMenu`; labels are untouched. |
| Menu button and drawer on every page | Button at the screen edge (manual) | yes by code | `header` is a full-width grid with no side padding. The button is in the first `auto` column, the spacer (2.75rem) mirrors it, and the name sits in the centred `1fr` column. The drawer is `position: fixed` and is unchanged. The manual step is in the README, as the spec requires. I did not do a visual check at 360, 1280 and 1920 px; that is the human's manual step. |

The other site-menu requirements (current page, opening and closing, motion, no JavaScript, look) do not depend on the header wrapper. Their e2e and unit tests pass.

### Quality
- The change is minimal and follows `design.md`: wrapper removed, grid moved to `header`.
- No dead code. `header .page` is gone from the CSS, and `.page` stays only for `main`.
- No new dependency and no change outside the scope.

### Blocking findings
None.

### Non-blocking notes
1. `README.md:167-168` tells the tester to check that "the site name is centred … on the home", but the home has no site name link. The spec scenario has the same wording. It is harmless, since on the home only ☰ needs checking.
2. At 360 px there is no side padding in the header, as the design says. The name is not padded from the spacer except by the 0.5rem gap, so a long name wraps near the edges. This is as the design intends, and the manual step covers it.
