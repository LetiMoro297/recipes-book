## Why

The content templates list accepted values field by field, but do not say which values are fixed codes the program
knows and which are free Italian text. Whoever fills a file may translate `low` or `vegan`, or write an English title.

## What Changes

- The comments of `content/templates/recipe.yaml` and `ingredient.yaml` mark every non-numeric value as one of three
  kinds: fixed code (English words or standard codes, written as listed), id (copied exactly from a list or a file
  name) or free Italian text.
- A short legend at the top of each template explains the kinds it uses.
- The template test checks the marks.

Out of scope: the fields, the active example values, the accepted values and the import checks; the site wizard;
`docs/content.md`; renaming any id.

Dependencies: `synthetic-content` (already integrated).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `content-files`: added requirement, the templates mark the kind of each value.

## Impact

`content/templates/recipe.yaml`, `content/templates/ingredient.yaml`, `src/lib/server/content/templates.test.ts`. No
runtime code, data or dependency changes.
