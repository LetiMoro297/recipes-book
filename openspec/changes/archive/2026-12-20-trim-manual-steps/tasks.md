## 1. Trim the manual steps

- [x] 1.1 In `docs/manual-steps.md`, list every `manual step` citation in `openspec/specs/` (`grep -rn "manual step" openspec/specs`) and map it to a step; these steps stay
- [x] 1.2 Drop `Photos`, `Default database location` and `Writing content from the templates` after confirming each is covered by its test (`e2e/site.spec.ts`, `src/lib/server/photos.test.ts`, `e2e/server.spec.ts`, `src/lib/server/content/templates.test.ts`); keep any part no test covers
- [x] 1.3 Shorten the kept steps: say what to judge, not the sizes, counts and click sequences of the spec scenarios; merge repeated items (accent colours, dimming, crops, look and layout)
- [x] 1.4 Group the small repository steps (caches, nothing left behind, other worktrees, fresh clone, checks detect violations, e2e port) into one short section
- [x] 1.5 Use `##` headings; keep the `# Manual steps` title and the anchor names; link `../README.md#setup-and-run` and `conventions.md` in the fresh-clone step
- [x] 1.6 Keep the git hooks section's `## Git hooks` heading, `git clone . "$TMPDIR/hooks-check"` and the cleanup `rm -rf` line; the file is about 140 lines

## 2. README and test

- [x] 2.1 `README.md`: state once that every page except the home has the site name and the back button
- [x] 2.2 `src/project.test.ts`: expect `## Git hooks`
- [x] 2.3 Check that every link and anchor to `docs/manual-steps.md` still resolves, then run the local checks (lint, formatting, types, unit tests); no e2e file is affected
