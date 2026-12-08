## 1. Unit plurals

- [ ] 1.1 `plural` (nullable text) on the `unit` table in `src/lib/server/db/schema.ts`, migration generated with `npm run db:generate` and committed; test in `schema.test.ts`: scenario "Unit plural" (recipe-schema), and `npm run db:generate` reports no further change
- [ ] 1.2 Import: the list reader accepts `plural` only in `units.yaml` (non-empty text), `Entry` and the writer carry it into `unit.plural`; tests in the import test files: scenarios "Plural stored", "Invalid plural", "Plural in another list", "Plural is replaced on re-import", "Unit with a plural"
- [ ] 1.3 `content/units.yaml`: header comment explaining `plural` and the twelve starter plurals (none for `g`, `kg`, `ml`, `l`); test: scenario "Starter plurals" (the repository file imports without error and holds them)

## 2. Page logic

- [ ] 2.1 `src/lib/recipe-view.ts` (`recipeDiet`, `formatMinutes`, `roundQuantity`, `formatQuantity`, `scaleQuantity`, `unitText`, `digitsOnly`, `commitServings`, the servings bounds); unit test `recipe-view.test.ts`: scenarios "Vegan recipe", "Vegetarian recipe", "Other recipe", "Same ingredient on two lines" (diet function), "Minutes format", "Quantity format", "Unit singular and plural", "Plural follows the displayed quantity", "Rescaling", "Valid and invalid values", "Digits only"

## 3. Data

- [ ] 3.1 `getRecipe(db, id)` in `src/lib/server/catalog.ts` (course name, tools and lines and steps in written order, unit with plural, allergen union, derived diet, `undefined` for an unknown id); tests on a temporary migrated database in `catalog.test.ts`: scenarios "Line parts in order", "Line without quantity", "Quantity without unit", "Several lines of one ingredient", "Tools in order", "Steps in order", "Union in EU order", "No allergens", unknown id

## 4. Shared styles and photo frame

- [ ] 4.1 Move `.sr-only`, the `[data-diet]` accent mapping and `.badge` to `src/app.css`, and extract `src/lib/PhotoFrame.svelte` (`src`, `alt`, `ratio`) with the image or the placeholder; the ingredient page uses them with unchanged output; its existing component and e2e tests keep passing; test: scenario "One definition of the hidden text style" (in `app.css.test.ts` and a check that no page component defines `.sr-only`)

## 5. Page

- [ ] 5.1 `src/routes/ricette/[id]/+page.server.ts` (load, `error(404)` when unknown) and `+page.svelte` with the parts in the order of the spec: photo, course and badge with `data-diet`, title and description, difficulty icons, times, source and notes, allergens, ingredients with the servings control (state, live rescaling, digits only, revert on blur and Enter, limits, `{#key}` on the recipe id), tools, steps; scoped styles from the `app.css` tokens; title with `pageTitle`
- [ ] 5.2 Component test with `render` from `svelte/server` and hand-made data: scenarios "Full recipe", "With a photo", "Without a photo", "Vegan recipe", "Vegetarian recipe", "Other recipe", "Title and description", "Levels" (difficulty), "Preparation and cooking", "No cooking", "Both present", "Both absent", "Union in EU order", "No allergens", "Line with quantity and unit", "Line parts in order", "Line without quantity", "Quantity without unit", "Several lines of one ingredient", "Server-rendered default", "Limits in the markup", "Tools in order", "No tools", "Steps in order", "Texts are text"

## 6. End-to-end tests

- [ ] 6.1 Extend the fixture builders of `e2e/support.ts` (recipe: course, description, times, difficulty, source, notes, tools, ingredient lines with quantity, unit and note, steps, photo; units with plural; ingredient diet and allergens) without changing the behaviour of the existing e2e files
- [ ] 6.2 `e2e/recipe-page.spec.ts` on a spawned server with fixture content and a temporary photos folder: scenarios "Existing recipe", "Unknown recipe", "Reflects the database" (run `content:import` on the same database while the server runs), "Texts are text", "Full recipe", "With a photo" (the photo URL answers 200), "Without a photo", "Vegan recipe", "Vegetarian recipe", "Other recipe", "Levels", "Line with quantity and unit", "Unit singular and plural", "Union in EU order", "Nothing from outside", "Ingredient links are served", "Recipe path is served" (a home link requested)
- [ ] 6.3 `e2e/home.spec.ts`: the test "the recipe page of the next change is not found yet" becomes a test that an unknown recipe id (`/ricette/no-such-recipe`) is the 404 page (scenario "Unknown recipe" of `site-layout`)

## 7. Documentation

- [ ] 7.1 README: description (the recipe page exists; the "comes in a later change" remark goes), the `plural` field of the units in "Content", and the manual steps "Recipe page" (scenarios "Landscape crop", "Accent colours", "Dimming", "Controls", "Without JavaScript", "Look and layout"), including the servings control in a browser

## 8. Checks

- [ ] 8.1 Run `npm run lint`, `format:check`, `check`, `test:unit`, and the e2e files of this change (`npm run test:e2e -- e2e/recipe-page.spec.ts e2e/ingredient-page.spec.ts e2e/home.spec.ts e2e/site.spec.ts`); `git status` clean after the build
