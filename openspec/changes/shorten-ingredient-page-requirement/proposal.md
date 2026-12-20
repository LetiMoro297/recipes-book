## Why

`openspec validate --all --strict` fails on `spec/ingredient-page`: the requirement "Season strip" is over 500 characters. The CI job `openspec` fails the same way.

## What Changes

- Spec `ingredient-page`: "Season strip" is shortened and split in two requirements, one behaviour each: "Season strip" (the 12 cells, their initials and accessible texts) and the new "Season strip label colour" (the colour and contrast of the highlighted labels).
- The wording is only tightened and moved: every sentence and every existing scenario keeps its meaning.
- No code or test change.

## Out of scope

- Any other spec; any change of behaviour or wording of behaviour.
- Code, tests, manual steps, process documents.

## Dependencies

None.

## Impact

`openspec/specs/ingredient-page/spec.md` (at archive).
