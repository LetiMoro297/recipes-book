## 1. Input/output and answers

- [x] 1.1 `terminal-io.ts`: `Io` type and the readline-based `Io` (`null` at the end of input); unit test with `PassThrough` streams (answer read, end of input gives `null`).
- [x] 1.2 `terminal.ts`: ask one field (question, hint, skip, `parseAnswer` + `checkAnswer`, resolution of choices by number, value, label, part of label, commas); unit tests for the "Questions from the core" and "Choosing" scenarios, with a scripted `Io` helper.

## 2. Flows

- [x] 2.1 Choose recipe/ingredient and the ingredient flow; tests for "Choose what to add" and "Ingredient asked in order".
- [ ] 2.2 Recipe flow: upfront group questions, lines and steps loops, unit skipped without quantity, new ingredient offer; tests for "Recipe lists and groups".
- [ ] 2.3 Pending ingredients after the recipe and the check/fix loop; tests for "New ingredients after the recipe" and "Errors before writing".
- [ ] 2.4 Summary, confirmation, `save`, final messages, failure and abort paths; tests for "Summary and confirmation", "Save and final message" (temporary `project()` and `migratedDb()`, import first) and "One write seam" (sources import no `node:fs`).

## 3. Entry and docs

- [ ] 3.1 First step of `runAddContent` (import, broken content gives errors and code 1) with its test; `scripts/add-content.ts` (thin entry, exit code) and `content:add` in `package.json`.
- [ ] 3.2 Docs: `README.md` (the command and its variables), `docs/content.md` "Adding content" (terminal front end), `docs/manual-steps.md` (manual run on a copy of the content).
- [ ] 3.3 Run the local checks (lint, format, types, unit tests).
