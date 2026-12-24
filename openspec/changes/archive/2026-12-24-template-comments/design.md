## Context

The templates are parsed by tests as well as read by people: their active lines import as they are, commented fields
are uncommented by tests, and `src/lib/add-content/fields.test.ts` takes as a field every line matching
`^(# )?[a-z_]+:`.

## Goals / Non-Goals

**Goals:** the kind of a value is visible where the value is written.

**Non-Goals:** changing any non-comment line.

## Decisions

- **Three fixed labels** (`Fixed code`, `Id`, `Italian text`) in each field's own comment, plus a legend at the top.
  A legend alone would make the reader map every field; a label alone would not say what it implies.
- **Ids are their own kind**, not "English codes": they are Italian words (`content-files`, "Ids"), but like codes
  they are copied exactly.
- **`origin` is a fixed code**: ISO country codes, fixed although not English words.
- **`source` is Italian text**: free text; the legend says proper names keep their own spelling.
- **Recipe line fields** (`ingredient`, `unit`, `note`, `group`) are explained one per line in the `ingredients`
  block: the label goes on that field's line or its continuation lines. The step `text` and `group` are labelled in
  the `steps` comment.

## Risks / Trade-offs

- [A new comment line starting `# word:` would be read as a field] → wrap comments so that no line starts with a
  lowercase word followed by a colon; the existing field tests catch it.
