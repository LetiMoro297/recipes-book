## Iteration 1 — 2026-12-24 — PASS

### Alignment
The proposal, delta spec, design and tasks agree with each other. The delta modifies one requirement, keeps its earlier scenarios (the Back one is tightened) and adds two. It does not contradict "Box opening click", "Box click decision" or ADR 0003.

### Checks run
| Command | Result |
|---|---|
| `openspec validate home-back-click --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 857/858: `src/githooks.test.ts` timed out at 30 s. The change does not touch it |
| `npx vitest run src/githooks.test.ts` | 6/6 pass on its own |
| `npm run test:e2e -- e2e/home.spec.ts` | 8/8 pass |

### Completeness
Tasks: 3/3. Requirements: 1/1.

### Scenarios
"Manual" scenarios were checked by reading the code and the SvelteKit client, **not in a real browser**. Their steps are in `docs/manual-steps.md`.

| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Box click while a page is loading | Box click while a link is loading | yes (by reading) | With the path at `/` and type `link`, `isBackPending` is false, so `open()` cancels the link (`src/routes/+page.svelte:49-59`). Manual step |
| | Leaving again during that opening | yes (by reading) | `+page.svelte:39-41, 49-59`, unchanged. Manual step |
| | Box click while Back is loading | yes (by reading) | `src/lib/home-box.ts:31-32`, `+page.svelte:106-111`: both clicks return `follow`. Manual step |
| | Another link, then the box, while Back is loading | yes (by reading) | The type is `link` but the path is not `/`, so the click returns `follow`. Manual step |
| | Pending Back | yes | `home-box.ts:31-32`; `src/lib/home-box.test.ts:39-47` covers the five cases in order |

The other main-spec requirements of `cookbook-home` still hold: `boxClick`, `open()` and `reset()` are unchanged, and the unit and home e2e tests pass.

### Quality
The code follows `design.md`: a pure function in `home-box.ts`, with the `popstate` check kept. It adds no state, dependency, dead code or out-of-scope change.

### Blocking findings
None.

### Non-blocking notes
1. **Wiring not tested:** no automated test covers `+page.svelte:109`, so reverting it would leave the tests green. `design.md` accepts this until `browser-e2e`.
2. **Back to another `/` entry, then another link, then the box:** `isBackPending('link', '/')` is false, although the requirement says a Back stays pending "until a page shows". The scenario "Pending Back" asks for this result. From reading the code, a `/` to `/` Back loads no data, so it should not stay pending long enough to matter.
3. **Home reached from `/schedario`:** if Back is pending and the box is clicked, the link's URL equals the address. SvelteKit then uses `replace` (`client.js:3251-3257`), rewriting that entry with the same URL. No page is lost from the history, though the delta says "replaces no history entry".
