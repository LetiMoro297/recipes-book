## Context

`unique()` in `tests/e2e/browser/fixtures.ts` makes a name per project. Only `add-recipe.spec.ts` uses it, for the recipe title and the new ingredient. See `proposal.md`, "Why".

## Goals / Non-Goals

**Goals:** names that differ between attempts and between projects.

**Non-Goals:** removing what a failed attempt leaves in the database.

## Decisions

- **Add `testInfo.retry` in the spec file, keeping `unique()` for the project part.** The agreed scope names the spec file. Changing `unique()` would also work, but has no other caller to serve.
- **Include it on every attempt, the first one (0) too.** One rule, with no special case.
- **The title keeps starting with "Zuppa".** The test expects the address `/ricette/zuppa-…`.

## Risks / Trade-offs

- [Agents cannot run browser tests] → verified by reading, lint, formatting and types; CI runs the test.
- [A failed attempt leaves its recipe and ingredient behind] → the database is thrown away after the run, and no other test expects a count of them.
