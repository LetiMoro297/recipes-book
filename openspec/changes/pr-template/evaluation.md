## Iteration 1 — 2026-12-09 — PASS

### Alignment
The proposal, delta spec, design and tasks agree with each other. Design D1–D4 match the spec's requirements and scenarios. The change adds one new capability, `pr-template`, so it modifies no requirement in `openspec/specs/` and duplicates none. It is consistent with `AGENTS.md` ("merge only when CI is green") and `docs/agents/orchestrator.md` §4.9 (one line per session). No ADR is affected. Out-of-scope items are untouched: the diff has no workflow, hook or process-document changes.

### Checks run
| Command | Result |
|---|---|
| `openspec validate pr-template --strict` | valid |
| `npm run lint` | no output, passes |
| `npm run format:check` | "All matched files use Prettier code style!" |
| `npm run check` | 0 errors, 0 warnings (899 files) |
| `npm run test:unit` | 26 files, 285 tests passed |
| e2e | not run: the change touches no app behaviour, and the spec has no e2e scenario |
| `git status --short` | clean |

### Completeness
Tasks: 3/3. Requirements: 2/2. The diff contains only the change artifacts, `.github/pull_request_template.md`, `src/pr-template.test.ts` and one line in `README.md`. Nothing falls outside the scope.

### Scenarios
| Requirement | Scenario | Satisfied | Evidence (code, test) |
|---|---|---|---|
| Pull request template | Sessions section | yes | `.github/pull_request_template.md:1-5`; `src/pr-template.test.ts:9-13` |
| Pull request template | CI checklist | yes | `.github/pull_request_template.md:7-9`; `src/pr-template.test.ts:15-17` |
| Pull request template | Nothing else | yes | headings exactly `Sessions`, `Checklist`, no title; `src/pr-template.test.ts:19-22` |
| Pull request template | Passes the format check | yes | `npm run format:check` clean; `.github/` not in `.prettierignore` |
| Template documented | README mention | yes | `README.md:40`; `src/pr-template.test.ts:24-29` |

### Quality
Minimal template following D1/D2; short structural test as D3 intends; README line next to "Commits" as D4 says. No new dependency, dead code or duplication.

### Blocking findings
None.

### Non-blocking notes
1. The test checks that the comment and the list item are in the Sessions section, not their order. Negligible risk, deliberately loose.
2. The "Nothing else" test checks headings and the absence of a title, not stray paragraphs. Fits the design's brittleness trade-off.
