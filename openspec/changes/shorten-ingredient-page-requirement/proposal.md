## Why

`openspec validate --all --strict` fails on `spec/ingredient-page`: the requirement "Season strip" is over 500 characters. The CI job `openspec` fails the same way.

## What Changes

- Spec `ingredient-page`: "Season strip" is removed and replaced by two requirements, one behaviour each: "Season strip cells" (the 12 cells, initials, highlighting, accessible texts) and "Season strip label colour" (colour and contrast of the highlighted labels).
- Wording and scenarios are copied unchanged, each scenario in one place; nothing else changes in meaning.
- No code or test change.

## Out of scope

- Any other spec; any change of behaviour or wording of behaviour.
- Code, tests, manual steps, process documents.

## Dependencies

None.

## Impact

`openspec/specs/ingredient-page/spec.md` (at archive).
