## Context

`.github/pull_request_template.md` now is: the comment `<!-- Draft with `/pr-description`. -->`, then the level-2 sections Features, Fixes, Content, Tooling & CI, Documentation, Process (each with an empty list item `-`), then Checklist with `- [ ] CI is green`. The `pr-description` skill fills it and omits empty sections. `src/pr-template.test.ts` (Vitest) checks the old structure and fails.

## Goals / Non-Goals

**Goals:** spec and test describe the current template; `npm run test:unit` passes.
**Non-Goals:** see "Out of scope" in `proposal.md`.

## Decisions

### D0. Replace the requirement instead of modifying it

OpenSpec 1.8 rejects a MODIFIED requirement that drops a current scenario ("Sessions section" no longer applies). So the delta removes "Pull request template" and adds "Pull request template sections" with the new scenarios. Same capability, same intent; only the requirement name changes.

### D1. The spec follows the template, not the skill

The spec states the template's structure (header comment, section order, one empty list item per topic section, the CI task). Which items go in which section is the skill's rule (its section table), so the spec does not repeat it: one topic in one place.

### D2. Test keeps the existing approach

Same file, same `section()` helper; assert structure only, as the archived `pr-template` design D3 did:
- the first line is exactly the header comment;
- each topic section contains an empty list item (`/^-[ ]?$/m`);
- the CI task under "Checklist" (unchanged test);
- the level-2 headings equal the seven expected ones in order, and there is no level-1 heading;
- the README test is unchanged.

The "Sessions" test is replaced; no test for removed content is added.

## Risks / Trade-offs

- Exact match of the header comment: a reword of the comment needs a spec change. Accepted: the comment is one short line and is the template's pointer to the skill.
