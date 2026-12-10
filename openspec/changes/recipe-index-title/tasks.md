## 1. Index key functions

- [ ] 1.1 Create `src/lib/index-key.ts` with `indexKey(title, indexTitle?)` and `indexLetter(key)` exactly as in design.md ("Shared module"). Unit test `src/lib/index-key.test.ts`: `indexKey('Pasta aglio e olio', 'aglio e olio')` is `'aglio e olio'`; `indexKey('Zuppa di farro')`, `indexKey('Zuppa di farro', null)` are the title; `indexLetter` gives `A` for `aglio e olio`, `Z` for `Zuppa di farro`, `E` for `Éclair al caffè`, `O` for `Ópera`, `Q` for `Quattro formaggi`, `R` for `Risotto`, and `undefined` for `4 formaggi`, `«Carbonara» della nonna`, `(Quasi) carbonara`, `'Nduja e patate`, `Œufs en meurette`

## 2. Database

- [ ] 2.1 In `src/lib/server/db/schema.ts` add `indexTitle: text('index_title')` to `recipe`, right after `title`. Run `npm run db:generate -- --name add_recipe_index_title`; check `drizzle/0003_add_recipe_index_title.sql` holds only `ALTER TABLE \`recipe\` ADD \`index_title\` text;`; commit the SQL, its snapshot and `_journal.json` as generated; run `npm run db:generate` again: it reports no change (delete nothing it did not create)
- [ ] 2.2 In `src/lib/server/db/schema.test.ts`, `describe('recipe')`: extend "accepts a minimal row, with null optional columns" so `index_title` is also null; add a test for scenario "Index title column" (recipe-schema)

## 3. Import

- [ ] 3.1 In `src/lib/server/content/types.ts` add `indexTitle?: string` to `Recipe`, right after `title`
- [ ] 3.2 In `recipe()` of `src/lib/server/content/validate.ts`: add `index_title: false` to the field spec (after `title`) and `indexTitle: text(ctx, m.index_title)` to `value` (after `title`); then the two checks of design.md ("Validation in `recipe()`"), using `indexKey` and `indexLetter` from `src/lib/index-key.ts`. `write.ts` stays unchanged
- [ ] 3.3 In `src/lib/server/content/validate.test.ts`, `describe('recipe file')`: add `indexTitle` to the expected object of "reads a complete recipe" (add an `index_title` line to its YAML) and check `indexTitle` is `undefined` for a minimal recipe. New `describe('index title')` with one test per scenario of content-import "Index title checks" except "Existing content imports" (use `recipeWith('title: …', 'index_title: …')` and `expectErrors` with path, line and a distinctive word), and a test for content-files "Index title trimmed", "Whole title as index title", "Accented first letter"
- [ ] 3.4 In `src/lib/server/content/write.test.ts` add a test: importing recipes with and without `index_title` stores `aglio e olio` and null in `recipe.index_title` (content-files scenarios "Index title given", "No index title")
- [ ] 3.5 Run `npm run content:import` on the repository content: it succeeds (scenario "Existing content imports")

## 4. Template and docs

- [ ] 4.1 In `content/templates/recipe.yaml`: under the `title` comment add that the title must start with a letter (accents allowed) and that numbers are written in words (`Quattro formaggi`, not `4 formaggi`). After `title:` add a commented block for `index_title`: optional; the part of the title the recipe is filed under in the card index A–Z, copied exactly from the title (same case and accents), e.g. `aglio e olio` for `Pasta aglio e olio`; without it the recipe is filed under its title; it must start with a letter. End the block with the commented example line `# index_title: esempio` (valid for the template title `Ricetta di esempio`)
- [ ] 4.2 In `src/lib/server/content/templates.test.ts` add `index_title` to the field names of "explain every field"; add a test that the template with `# index_title: esempio` uncommented still imports
- [ ] 4.3 In `README.md`, section "Content", add after the "Add an ingredient or a recipe" bullet one bullet "**Index title**": recipes are filed A–Z by their index key, the optional `index_title` (a part of the title, written exactly as in it) or else the title; the key must start with a letter (accents folded: `À` → `A`), numbers in words; otherwise the import reports an error

## 5. Checks

- [ ] 5.1 Run the local checks (`npm run lint`, `npm run format:check`, `npm run check`, `npm run test:unit`): all pass
