## 1. Move the sections

- [ ] 1.1 Create `docs/conventions.md` ("Coding conventions" and "Project checks"), `docs/content.md` ("Content") and `docs/manual-steps.md` ("Manual steps") with the text of `README.md` unchanged, each under a `#` title; fix only the relative links (`../README.md#setup-and-run`, `../AGENTS.md`, other anchors)
- [ ] 1.2 Remove the moved sections from `README.md` and add the index; fix the `README.md` links to moved sections (`#content`)
- [ ] 1.3 Check that no link or anchor in `README.md` and `docs/` (outside process docs) is broken, and that every command the docs name still exists

## 2. Tests

- [ ] 2.1 `src/project.test.ts`: README headings and index links, headings of the new files, git hooks strings and `.github/workflows/ci.yml` read from the file that holds them
- [ ] 2.2 `src/ci.test.ts`: read the "Project checks" table from `docs/conventions.md`
- [ ] 2.3 `src/pr-template.test.ts`: read the template line from `docs/conventions.md`
- [ ] 2.4 Run the local checks (lint, formatting, types, unit tests); no e2e file is affected

## 3. Specs

- [ ] 3.1 Check that the delta specs cover every `README.md` mention of `openspec/specs/` (`grep -rn README openspec/specs`; process-doc mentions of `AGENTS.md` stay) and that no mention is left stale
