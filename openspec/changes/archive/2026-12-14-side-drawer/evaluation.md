# Evaluation: side-drawer

## Iteration 1 — 2026-12-14 — PASS

### Alignment
- Proposal, design, tasks and the four delta specs agree with each other.
- `site-layout` MODIFIED "Back link" matches the main requirement name and keeps its four scenarios.
- `site-urls` uses ADDED, as design.md says, to avoid a conflict with `card-box-home`.
- `ingredient-list` defines the order that `ingredient-page` cites from `home-page`.
- No conflict with ADR 0003: no outside resources, and motion only under `no-preference`.
- The main `site-layout` "Site header and identity" still holds, because the header keeps its link to `/`.
- Out-of-scope items (home page, `home-page` spec, error-page links) are untouched.

### Checks run
| Command | Result |
|---|---|
| `openspec validate side-drawer --strict` | valid |
| `npm run lint` | 0 errors, 0 warnings |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 35 files, 375 tests, all pass |
| `npm run test:e2e -- e2e/site-menu.spec.ts e2e/ingredient-list.spec.ts e2e/ingredient-page.spec.ts e2e/site.spec.ts e2e/home.spec.ts` | 37 passed |
| `git status --short` after the checks | clean |

### Completeness
Tasks: 15/15. Requirements: 11/11 (site-menu 5, ingredient-list 3, site-urls 1, site-layout 1, plus the modified back link). Every task was checked against the code, not only its tick.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence |
|---|---|---|---|
| Menu button and drawer | On every page | yes | `src/lib/SiteMenu.svelte:35-48`, `src/routes/+layout.svelte:10`; `e2e/site-menu.spec.ts:30-48` covers all six paths; `src/lib/SiteMenu.test.ts` |
| Menu button and drawer | One definition | yes | `src/lib/labels.ts`; `src/app.css.test.ts` (menu texts, only the layout imports `SiteMenu`) |
| Current page | Current entry | yes | `e2e/site-menu.spec.ts:50-54`, `SiteMenu.test.ts` |
| Current page | Pure function | yes | `src/lib/site-menu.test.ts` (all six paths) |
| Current page | Looks different (manual) | yes | `SiteMenu.svelte:98-102` (bold, accent bar); README "Menu" |
| Opening and closing | Mouse, keyboard and focus, card index (manual) | yes | popover attributes, `ontoggle`/`onfocusout`/`afterNavigate` at `SiteMenu.svelte:15-27`; README "Menu" |
| Motion | Still under reduced motion | yes | `SiteMenu.svelte:108-127`; `src/app.css.test.ts` extracts the `no-preference` block and checks that every `transition` is inside it |
| Motion | Slide and reduced motion (manual) | yes | README "Menu" |
| Without JavaScript | Popover markup | yes | `e2e/site-menu.spec.ts:30-48` |
| Without JavaScript | JavaScript disabled (manual) | yes | README "Menu" |
| Menu look | Look and phone (manual) | yes | `width: min(18rem, 85vw)`, README "Menu" |
| Ingredient list page | Page served, Links are served | yes | `+page.server.ts`, `+page.svelte`; `e2e/ingredient-list.spec.ts` |
| Ingredient list page | Empty database | yes | `e2e/ingredient-list.spec.ts:92`, `page.test.ts` |
| Ingredient list page | Reflects the database | yes | `e2e/ingredient-list.spec.ts:73` |
| Ingredient list page | Names are text | yes | `page.test.ts`, `e2e/ingredient-list.spec.ts:73` |
| Ingredient list page | No back link | yes | `page.test.ts`, `e2e/ingredient-list.spec.ts` |
| Ingredient list order | Case and accents | yes | `e2e/ingredient-list.spec.ts:73`: àcini, Aglio, banana, Sale…, Zucca |
| Ingredient list look | Nothing from outside | yes | `e2e/ingredient-list.spec.ts:56` |
| Ingredient list look | Phone and desktop (manual) | yes | README "Ingredient list" |
| site-urls | Path built | yes | `src/lib/urls.ts:18`, `src/lib/urls.test.ts` |
| site-urls | Ingredient list path is served | yes | `e2e/ingredient-list.spec.ts` |
| Back link | On the two pages | yes | `e2e/ingredient-page.spec.ts:171` (`href="/ingredienti"`, no "Torna alla home") |
| Back link | Not elsewhere | yes | `e2e/site.spec.ts:46`, `src/routes/schedario/page.test.ts:62` |
| Back link | One definition | yes | `src/app.css.test.ts` |
| Back link | Look (manual) | yes | README "Back link" |

### Quality
- The code follows design.md: popover `nav`, the three script handlers, the pure `currentEntry` and the three-column header with a spacer.
- No `100vh`, `100dvh` or `min-height`. `homeLinkLabel` is gone from `src`, `e2e`, specs and docs. No new dependency, no dead code, nothing outside the scope.
- Both new `eslint-disable` comments for `svelte/no-navigation-without-resolve` carry a reason, in line with the existing ones.
- README is updated in "Description", "Back link", "Menu" and "Ingredient list"; one topic in one place.

### Blocking findings
None.

### Non-blocking notes
1. `src/lib/SiteMenu.svelte:25-28`: the design excludes the ☰ button from the focus-out close, so Shift+Tab from ✕ moves the focus to ☰ and leaves the drawer open. The spec says the drawer closes when focus leaves it. The exclusion is needed so that a click on ☰ does not close and then reopen the drawer, so this is acceptable, but the manual "Keyboard and focus" step only exercises forward Tab.
2. Browser behaviour is not covered by automated tests: the slide, focus return, Escape, light dismiss, and whether `afterNavigate` fires when the current page's entry is clicked. design.md allows a click-handler fallback if it does not fire. I did not run the README manual steps, as there is no browser here.
3. The e2e spec `the link of the home is served` in `e2e/ingredient-page.spec.ts:239` is unrelated to this change and still passes.
