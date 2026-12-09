## Context

`docs/agents/orchestrator.md` §4.9 defines the PR description: the sessions merged into `develop` since the last PR, one line each. The human merges the PR by hand only when CI is green (`AGENTS.md`). GitHub uses `.github/pull_request_template.md` as the initial description of every PR in the repository. No `.github/` directory exists yet; `ci-pr-checks` will add `.github/workflows/` independently.

## Goals / Non-Goals

**Goals:** a template that matches §4.9 and shows the green-CI rule at merge time.
**Non-Goals:** see "Out of scope" in `proposal.md`.

## Decisions

### D1. Two sections: "Sessions" and "Checklist"

"Sessions" holds a list with one line per session, as §4.9 says. The line format is not fixed (the Orchestrator writes it, e.g. the session id and what it delivered); a rigid format would add a rule that §4.9 does not have. An HTML comment states the rule, so it disappears from the rendered description. The empty list item (`- `) is the line to fill.

"Checklist" holds one task, `- [ ] CI is green`, ticked by the human before merging. It is the only item: the other conditions (the checks) are what CI runs, so repeating them would duplicate `README.md`.

### D2. No title and no other sections

The title is typed in the GitHub form, not in the body. Extra sections (motivation, screenshots, test plan) would be empty for a PR that only carries already-reviewed sessions; the process has a place for each of them (changes, evaluation reports).

### D3. Test as a unit test of the file

`src/pr-template.test.ts` (Vitest, like `src/project.test.ts` and `src/app.css.test.ts`) reads the file and checks the scenarios: the level-2 headings are exactly `Sessions` and `Checklist`, the comment and a list item sit under "Sessions", the unchecked task sits under "Checklist". It also checks that `README.md` names the template. The format scenario is covered by the existing `npm run format:check`, which scans `.github/` (it is not in `.prettierignore`).

### D4. README line

One sentence in the coding-conventions list, next to "Commits", saying that PRs `develop` → `master` use the template. No new section.

## Risks / Trade-offs

- A test on the exact wording of a Markdown file is brittle: it asserts only structure (headings, task, list item), not the comment's prose beyond a keyword.
