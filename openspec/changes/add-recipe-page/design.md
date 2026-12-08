## Context

`add-site-theme` gave the site its look (`src/app.css` tokens, root layout, 404 page), `pageTitle`, the URL functions, the photo route and the Italian sort. `add-ingredient-page` added `src/lib/labels.ts`, the ingredient page (diet accent through `data-diet`, photo or placeholder, allergens) and `catalog.ts`. The database already holds everything the recipe page shows (`recipe`, `course`, `tool`, `unit`, `recipe_tool`, `recipe_ingredient`, `recipe_step`, the ingredients and their allergens) except the unit plural. Motivation: `proposal.md`. Behaviour: `specs/`. The look: ADR 0003.

## Goals / Non-Goals

**Goals:**
- A recipe page that reads well on a phone in the kitchen, with a servings control that works without a round trip to the server.
- Everything shared with the ingredient page (labels, allergen order, diet accent, badge, photo frame, hidden-text style) is reused, not copied.
- Every presentation rule (diet, minutes, quantity rounding, plural, servings validation) is a pure function that unit tests pin.

**Non-Goals:** see "Out of scope" in `proposal.md`.

## Decisions

### D1. Unit plural: schema, import, content

- `schema.ts`: the `unit` table gets `plural: text()` (nullable). A migration is generated with `npm run db:generate` and committed; the applied migrations are not touched.
- The import: the list reader (`validate.ts`, function `list`) accepts the fields `id` and `name` for every list. For the units list it also accepts `plural`, read as a text like `name` (so the existing checks for empty text and wrong type apply, and unknown-field errors still name `plural` in the other three lists). `Entry` (in `content/types.ts`) gets an optional `plural`; the writer inserts it with the unit (the other lists ignore it). The cleanest shape is a per-list set of allowed optional fields passed to the reader, rather than a second reader for units.
- `content/units.yaml`: the header comment documents `plural`; the twelve units of the proposal get their plural, `g`, `kg`, `ml`, `l` none. Recipe files are untouched: they keep the singular unit id.
- The plural is a unit-level fact (a pinch is "pizzichi" in every recipe), so it lives in the list, not in the recipe lines. No other list gets it.

### D2. Pure functions: `src/lib/recipe-view.ts`

No server imports, so server and client code can use it (the page runs the scaling in the browser). It exports:

- `recipeDiet(diets)`: `vegan` when all are `vegan`; `vegetarian` when all are `vegan` or `vegetarian` and at least one is `vegetarian`; otherwise `none`. Input is the list of the diets of the ingredients (a repeated ingredient does not change the result).
- `formatMinutes(minutes)`: "N min" below 60; "H h" or "H h M min" from 60.
- `roundQuantity(value)` and `formatQuantity(rounded)`: the rounding rules of the spec (integer from 10; one decimal from 0,1; two decimals below 0,1 with a floor of 0,01; halves up, i.e. `Math.round`), and the Italian comma with no trailing zeros. They are two functions because the unit plural depends on the **rounded** value: a quantity shown as "1" is singular even if the exact value is 1,04.
- `scaleQuantity(quantity, servings, recipeServings)`: `quantity × servings ÷ recipeServings`.
- `unitText(unit, rounded)`: the `name` when `rounded <= 1` or the unit has no `plural`, the `plural` otherwise.
- `digitsOnly(text)` and `commitServings(text, lastValid)`: the servings field rules. `commitServings` returns the integer of the text when it is between 1 and 99 and `lastValid` otherwise (empty, zero, above 99); leading zeros are accepted (`007` → 7). The bounds are exported constants (`minServings = 1`, `maxServings = 99`).

Accepted consequence of the agreed rounding: one decimal means a written quarter shows as "0,3" (a "0,25 kg" recipe line reads "0,3 kg"). Recipes that need a finer quantity write it in a smaller unit (`250 g`).

The allergen union uses the existing `orderAllergens` of `ingredient-view.ts`; the labels come from `labels.ts`. Nothing is copied.

### D3. Data: `getRecipe(db, id)` in `src/lib/server/catalog.ts`

`getRecipe(db, id)` returns `undefined` for an unknown id, otherwise the recipe row (title, description, servings, prep and cook minutes, difficulty, source, notes, photo) with:

- `courseName`, by joining `course`;
- `tools`: the tool names ordered by `recipe_tool.position`;
- `ingredients`: the lines ordered by `recipe_ingredient.position`, each with the ingredient `id` and `name`, `quantity` (or null), the unit as `{ name, plural }` (or null) and `note` (or null);
- `steps`: the step texts ordered by `position`;
- `allergens`: the distinct allergen codes of the recipe's ingredients (unordered; the page orders them with `orderAllergens`);
- `diet`: `recipeDiet` of the diets of the ingredients of the lines.

The unit and the allergens are read with a few small joined queries, in the style of `getIngredient`; no optimisation is needed. The photo URL is not computed here: the page calls `photoPath('recipes', recipe)`.

### D4. Route and page

- `src/routes/ricette/[id]/+page.server.ts`: `load` calls `getRecipe(getDb(), params.id)` and throws `error(404)` when it returns `undefined`, as the ingredient route does. No `prerender`, no caching.
- `src/routes/ricette/[id]/+page.svelte`: one `<article data-diet={diet}>` rendering the parts in the order of the spec; the title is `pageTitle(title)` in `<svelte:head>`. Ingredient links use `ingredientPath(id)` under the same `eslint-disable` comment as the other pages (no base path).
- Line markup: a list (`<ul>`) of `<li>`; in each, the link, then a quantity element holding quantity and unit text, then the note in a `<small>`-style element of its own. The visual separator (for example an em dash, as in "Aglio — 6 spicchi") is presentation and may be added by CSS or text; the contract is the order of the parts.
- Multi-line text (notes, steps) keeps its line breaks with `white-space: pre-line`.

### D5. Servings control: state and progressive enhancement

- State lives in the component, in Svelte 5 runes: the committed servings (`$state`, initial value the recipe's `servings`) and the field text (`$state`, so a half-typed value is kept until it is committed). The quantity texts are derived from the committed servings with `scaleQuantity`, `roundQuantity`, `formatQuantity` and `unitText`, so the server renders the same markup as the browser at the initial value.
- The field is `type="text"` with `inputmode="numeric"` (no spinner, no `type="number"` quirks); on every input the text is filtered with `digitsOnly`, and when it is a valid value the committed servings follows it live (the quantities rescale while typing). On `blur` and on Enter, the text is set to `commitServings(text, committed)`, which reverts an empty, zero or too-large text to the last valid value. The "−" and "+" buttons change the committed value by 1 and the field text with it; they are disabled at `<= minServings` and `>= maxServings`. A recipe written for more than 99 servings starts at its own number, with "+" disabled and "−" working (no scenario: out of the realistic range).
- Labels for assistive technology: the field is labelled "Persone" (a `<label>`), the buttons have accessible names ("Una persona in meno", "Una persona in più") with "−" and "+" as visible text.
- Without JavaScript: the server render is complete and correct at the recipe's servings; the control is rendered but has no effect, which is accepted (the app is a SvelteKit app run on the owner's machine; no inert state is added).
- The page is reused by SvelteKit when the user goes from one recipe URL to another (same route, other `id`): the content of the page is wrapped in a `{#key recipe.id}` block so the state restarts at the new recipe's servings.
- No test can click the control in this project (Playwright is used as an HTTP runner, no browser is installed; no DOM test library is a dependency and none is added). The rules are covered by unit tests of the pure functions, the markup by the component test, and the behaviour by the manual step in `README.md`.

### D6. Shared styles and the photo frame

Both pages need the same accent, badge, hidden-text style and photo frame, so they move out of the ingredient page instead of being copied:

- `src/app.css`: `.sr-only`; the accent mapping, as a rule on `[data-diet]` setting `--accent` and `--accent-soft` from `--diet-<code>` and `--diet-<code>-soft` (terracotta when the attribute is `none` or missing); `.badge`. Class names are global, so they are generic.
- `src/lib/PhotoFrame.svelte`: a component with props `src`, `alt` and a `ratio` (`'1 / 1'` or `'4 / 3'`). With a `src` it renders the `img` (`object-fit: cover`), without it the decorative inline SVG placeholder (`aria-hidden`), in a frame of that aspect ratio on the soft accent. The ingredient page uses it with the square ratio and its output does not change (its component and e2e tests stay as they are); the recipe page uses `4 / 3`.
- The other styles of the ingredient page (cost, season, origin) stay where they are: they are not shared.
- The `src/app.css` unit test (`app.css.test.ts`) keeps passing and gets an assertion that `.sr-only` is defined there; the ingredient page's scoped copy is deleted.

### D7. Difficulty icons

Five inline-SVG chef's hats in a row (a simple path, drawn in the page, `aria-hidden`), `fill: var(--accent)` for the first N and a dimmed copy (reduced opacity, the stroke kept so the shape still reads) for the rest, with the text "Difficoltà N su 5" visually hidden through `.sr-only`. The filled ones carry a class so the markup test counts them, as the cost signs do on the ingredient page. The icon is a small inline component or an `{#each}` over `[1,2,3,4,5]` in the page; no icon library.

### D8. Tests and where each scenario is checked

- **Unit**: `recipe-view.test.ts` (diet derivation, minutes, quantity rounding and format, plural, scaling of the spec's example lines, `commitServings`, `digitsOnly`); `catalog.test.ts` extended (`getRecipe`: course name, tools in order, lines in order with unit and plural, repeated ingredient, steps, allergen union, diet, unknown id); the import tests extended (plural stored, invalid plural, plural in another list, replaced on re-import, `content/units.yaml` of the repository holds the starter plurals); `schema.test.ts` (the `plural` column, with and without); `app.css.test.ts` (`.sr-only`).
- **Component test** with `render` from `svelte/server` and hand-made data (the pattern of the ingredient page test): the page markup scenarios: photo and placeholder, badge per diet and `data-diet`, parts present or absent (cooking, source, notes, allergens, tools), difficulty icons and texts, ingredient lines (links, quantity, unit plural, note, no quantity), servings control markup (value, disabled buttons at the limits), steps, escaping. A test of `PhotoFrame` is covered through both page tests.
- **E2E** (Playwright over HTTP, no browser): a new `e2e/recipe-page.spec.ts` on a server the test spawns on fixture content (the helpers of `e2e/support.ts`, extended so recipe and ingredient builders accept lines with quantity, unit and note, a course, tools, steps, a photo and units with plural): 200 and title, 404 for an unknown id, photo and placeholder, the full page order, diet derivation for the three diets, the quantity and plural texts, allergen union, "Nothing from outside", re-import without restart, an ingredient link followed.
- **`e2e/home.spec.ts`** runs on the shared server whose content is the human's own, so the old test (`/ricette/pasta-aglio-olio` answers 404) is replaced by one that requests an id no content has (`/ricette/no-such-recipe`) and expects the 404 page; it does not depend on content. The "Recipe path is served" scenario is covered in `e2e/recipe-page.spec.ts` on fixture content.
- **Manual** (README): the look of the page at 360 and 1280 px, landscape crop, accent colours, difficulty dimming, the servings control in a browser (buttons, typing, Enter, blur, limits, quantities following live), the page with JavaScript disabled.

### D9. Documentation

README: "Description" says the recipe page exists (the "comes in a later change" remark goes) and lists the page's parts in one sentence; "Content" documents the `plural` field of the units (one line, next to the lists); "Manual steps" gets "Recipe page" with the checks of the manual scenarios, including the servings control. The `site-layout`, `site-urls` and `ingredient-page` deltas drop the statements that the recipe page answers 404.

## Risks / Trade-offs

- [The servings control has no automated browser test] → the logic is in pure functions with unit tests, the markup is tested, and the manual step in the README covers the browser behaviour; the agreed state of the project (no browser tests until a CI change adds them).
- [Without JavaScript the control does nothing] → the page still shows the recipe's own servings and quantities; accepted.
- [One decimal rounds a written 0,25 to "0,3"] → agreed rule; recipes with fine quantities use a smaller unit. Documented here so it is not mistaken for a bug.
- [Moving styles out of the ingredient page can change its look] → the move keeps rules identical (same values, same names); the ingredient page's markup tests stay unchanged and the README manual steps of both pages are run.
- [The diet is derived, so a recipe is "vegetarian" only as far as its ingredients are described] → intended: no second field to keep in sync.
