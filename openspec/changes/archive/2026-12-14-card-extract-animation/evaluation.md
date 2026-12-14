# Evaluation: card-extract-animation

## Iteration 1 — 2026-12-14 — PASS

### Alignment
The proposal, the delta spec (`card-index`: MODIFIED "Opening and closing the card", ADDED "Card animation"), the design and the tasks agree with each other. The design leaves the main-spec behaviour unchanged (hash, history, `fromTab`, Escape, click outside) and does not conflict with ADR 0003. The spec's reduced-motion rule follows that ADR.

### Checks run
| Command | Result |
|---|---|
| `openspec validate card-extract-animation --strict` | valid |
| `npm run lint` | 0 errors, 0 warnings |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 33 files, 368 tests passed |
| `npm run test:e2e -- e2e/card-index.spec.ts` | 7/7 passed |
| Real-browser run of the animation | **not run**: see note 1 |

### Completeness
Tasks: 5/5 ticked and done. Requirements: 2/2 implemented, a modified one and an added one. The spec has no browser-run scenarios, so none were exercised in a browser.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence |
|---|---|---|---|
| Card animation | Start and end of the movement (pure) | yes | `src/lib/card-motion.ts:10`, `card-motion.test.ts:5-15` (exact values −300/500/0.3125, 0.5 and 1) |
| Card animation | When the card moves (pure) | yes | `card-motion.ts:20`, `card-motion.test.ts:28-33` (450 / 0 / 0 / 0) |
| Card animation | Slide out and back, Forward, Turned round (manual) | by code review | `+page.svelte`: bidirectional `transition:extract` from the tab's rectangle, `transition:dim`. Svelte reverses an interrupted transition from the current `t`. `shown` keeps the closing card's content. README steps present. |
| Card animation | Arrival with a card open (manual) | by code review | `arrived = untrack(() => !!open)`, duration 0 only while `arrived && open`. The closing sees `open` undefined, so it is animated. The effect clears the flag once `open` is false. README "Direct address". |
| Card animation | Leaving the page (manual) | by code review | A local transition does not run when the page component is destroyed. README "Leaving the page". |
| Card animation | Reduced motion (manual) | by code review | `prefersReducedMotion.current` read at each transition start, so duration is 0. README "Reduced motion". |
| Card animation | Phone (manual) | by code review | `.card-slot` keeps `max-width: 32rem` and `max-height: 100%`. README "Phone". |
| Opening and closing the card | Card from the address, Server-rendered box, Open/Back/Forward, Click outside and Escape, Direct address, Unknown id | yes | Pure function and HTTP tests green. The dialog logic is untouched in the diff. The `page.test.ts` markup check now admits `.card-slot`, as task 2.4 allows. |

### Quality
- The code follows `design.md`: the pure module, the FLIP transition, the `Map` of tabs, `shown`, the wrapper and the dimming moved to the dialog background. There is no new runtime dependency.
- `IndexCard.svelte` is unchanged. The only test-file change is the one task 2.4 allows.
- No dead code or duplication. The two `eslint-disable` comments are justified in place.
- I confirmed by reading Svelte's source that the `extract` function runs in the intro effect created after the dialog's `showModal()` attachment, so the card is measured once the dialog is displayed. Svelte also treats a NaN or zero-size rect as zero duration, so it cannot produce NaN frames.

### Blocking findings
None.

### Non-blocking notes
1. The animation could not be run in a browser. Chrome failed to start in the sandbox, because it needs to write under `~/Library`, and `AGENTS.md` forbids that without the human's permission. The manual scenarios are therefore checked by code and Svelte-source review, not by watching them. The human should still run the README "Card index" manual steps.
2. Possible issue, not verified: a modal `<dialog>` has `overflow: auto` by default. While the card is transformed towards a tab below the viewport (for example the `Z` tab on close or arrival), the scaled card could extend the dialog's scrollable area and briefly show a scrollbar, or shift the centring on non-overlay-scrollbar platforms. The spec only forbids horizontal scrolling, and the tab's left edge stays inside the viewport. Check this in the manual "Direct address" and "Phone" steps; `overflow: hidden` on the dialog, with the card scrolling inside `.card-slot`, would be the fix if it appears.
6. `README.md:16-17`: the added sentence makes the description line about 160 characters, well over the roughly 110 used nearby. Prettier accepts it. Rewrapping would be tidier.
7. I left a `node build` server running on port 4791, started from this worktree with a database under `$TMPDIR`. The sandbox blocked my attempt to stop it, so it needs stopping by the human or the Orchestrator. My other temporary files in `$TMPDIR` are deleted, and `git status` is clean.
