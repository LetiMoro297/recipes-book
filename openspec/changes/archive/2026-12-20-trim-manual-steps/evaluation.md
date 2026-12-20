## Iteration 1 — 2026-12-20 — PASS

### Alignment
The proposal, design, delta spec and tasks agree. The delta modifies only the "Moved sections" scenario of `dev-environment`. In the main spec it says "text unchanged by the move"; the delta drops that clause. It adds two requirements: manual steps kept lean, and the README header sentence. `openspec validate --strict` passes. No ADR is affected.

### Checks run
| Command | Result |
|---|---|
| `openspec validate trim-manual-steps --strict` | valid |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run check` | 0 errors, 0 warnings |
| `npm run test:unit` | 45 files, 493 tests pass |
| `git status --porcelain` after the checks | empty |

I ran no e2e files. The change touches no code, and no e2e file covers its scenarios.

### Completeness
Tasks: 9/9. Requirements: 3/3 (README contents, manual steps kept lean, README header sentence).

### Scenarios
| Requirement | Scenario | Satisfied | Evidence |
|---|---|---|---|
| Manual steps kept lean | Only what tests do not cover | Yes | `docs/manual-steps.md` has no Photos, Default database location or Templates step. The photo step is covered by `e2e/site.spec.ts` (404s, removed file, `.webp`) and `photos.test.ts`. The database path and its git-ignore are asserted at `src/lib/server/db/index.test.ts:26-35`. The templates are covered by `templates.test.ts:23-82`. The file is 121 lines. |
| Manual steps kept lean | Specs still point to a step | Yes | I mapped every `manual step` citation in `openspec/specs/` to the new file. The CI, git hooks and hook-check, site command, service worker and PWA steps are all present. The "Git hooks" step and the "CI" step the specs name exist. |
| Manual steps kept lean | Headings and links | Yes | The title is `#` and all sections are `##` (lines 5-119). Line 104 links `../README.md#setup-and-run`, which exists at `README.md:45`. It also links `conventions.md#project-checks`, which exists at `docs/conventions.md:18`. |
| README states the header and back button once | One sentence | Yes | `README.md:14-15` has one sentence for both. With line breaks joined, "Every page except the home" appears once. |
| README contents (modified) | Moved sections | Yes | The main spec's "Manual steps" section exists in `docs/manual-steps.md`. |
| — | `src/project.test.ts` | Yes | `src/project.test.ts:67` expects `/^## Git hooks$/m`. The `git clone . "$TMPDIR/hooks-check"` line and the `rm -rf` line are kept. The test passes. |

### Quality
The change touches only `docs/manual-steps.md`, `README.md`, `src/project.test.ts` and the change artifacts. The anchor `manual-steps.md#git-hooks` still resolves (`README.md:67`, `src/project.test.ts:65`). The small repository steps are grouped in one "Repository" section. Repeated items are merged, and the spec numbers are mostly gone. The commits follow Conventional Commits.

### Blocking findings
None.

### Non-blocking notes
1. `docs/manual-steps.md` is 121 lines. The plan and the new requirement say "about 140". This is shorter, not longer, and the wording is loose, so I did not block on it.
2. The "Back link" item (`docs/manual-steps.md:16`) no longer says where each link leads (the ingredient list, or the card index with that recipe's card open). `openspec/specs/site-layout/spec.md:92` still ends with those targets and cites the manual step. I found no e2e assertion of the click targets, only of the link markup (`e2e/recipe-page.spec.ts:184`). The step is kept, so the scenario still has a step to cite. Adding "the link opens the list / the card" would make the step cover the whole scenario.

Temporary files: none left
