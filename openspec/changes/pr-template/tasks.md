## 1. Template

- [ ] 1.1 `.github/pull_request_template.md` as in design D1 and D2 (sections "Sessions" with an HTML comment and an empty list item, and "Checklist" with `- [ ] CI is green`); unit test `src/pr-template.test.ts`: scenarios "Sessions section", "CI checklist", "Nothing else"; run `npm run format:check`: scenario "Passes the format check"

## 2. Documentation

- [ ] 2.1 `README.md`: one line in the coding conventions naming the template for PRs `develop` → `master` (design D4); add to `src/pr-template.test.ts` the check of scenario "README mention"

## 3. Checks

- [ ] 3.1 Run the local checks (lint, format:check, check, test:unit); no e2e test is affected
