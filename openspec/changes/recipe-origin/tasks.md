## 1. Database

- [ ] 1.1 Add `author` (required, default `Letizia`) and `link` (optional) to `recipe`, and `given_name` (optional, declared last) to `user`, in the Drizzle schema and generate the migration (only three added columns, no table rebuild); tests: schema, and a migration of a database that already has a recipe, a user and a session.

## 2. Link and questions

- [ ] 2.1 Add the web address rule in `src/lib/` and use it in `checkAnswer` for the `link` field; new catalogue entry and new question of `source` (specs `content-add-core`); tests: accepted and refused values, catalogue.
- [ ] 2.2 Accept `link` in the first load (types, `validate.ts`) and carry it through draft, serialize and check; commented `link` and updated `source` comment in `content/templates/recipe.yaml`; tests: import (kept, wrong), YAML, posted draft, templates, rules equal to the import's.
- [ ] 2.3 Wizard: address keyboard on the `link` screen; update the flow, summary and draft tests for the new screen.

## 3. Author

- [ ] 3.1 Read the `given_name` claim and store it at every sign-in, invite registration included (design 3); tests: claim present and absent, owner, invited and returning user.
- [ ] 3.2 Add the author function, put what it needs in `Locals.user` and set the recipe's `author` in the save path; tests: given name, fallback to the first word, email as name, forged value in the draft, first load gives `Letizia`.

## 4. Recipe page

- [ ] 4.1 Show "Ideatore", "Link" and "Autore" in place of "Fonte" (spec `recipe-page`); unit tests of the page and `e2e/recipe-page.spec.ts` (with `e2e/support.ts`).

## 5. Docs and checks

- [ ] 5.1 Update `README.md` (parts of the recipe page) and `docs/content.md` (`link`, author set on save).
- [ ] 5.2 Run the local checks and the e2e files touched or covering these scenarios (`recipe-page`, `add-wizard`).
