## Why

The import compares ingredient names only for files with no other error. When two ingredient files share a name and one of them also has another error, the duplicate is not reported: the person fixes the other error, imports again, and only then learns of the duplicate.

## What Changes

- The uniqueness check compares the name of every ingredient whose name is valid, even when the file has other errors. An ingredient whose name is itself invalid is not compared.
- Spec `content-import`: the "Uniqueness checks" requirement says so, with new scenarios.

## Out of scope

- Any other change to validation or to error messages.
- Uniqueness checks of list entries (ids, names): unchanged.

## Dependencies

None.

## Impact

`src/lib/server/content/validate.ts`, `validate.test.ts`, spec `content-import`.
