## Context

`src/routes/ricette/[id]/+page.svelte` renders the recipe with `$derived`/`$state` servings and an `amount(line)` function that scales one line and formats it with `roundQuantity`, `formatQuantity` and `unitText` (`src/lib/recipe-view.ts`). `getRecipe` returns each ingredient line as `{ id, name, quantity, unit: { name, plural } | null, note, group }`. A grouped recipe renders one `<ul class="ingredients">` per run of the same group, so the page has no single ingredients list to hang the sheet on. The side menu (`SiteMenu.svelte`) is a `popover` drawer: Esc and click outside close it with no JavaScript, and `ontoggle` moves focus to its close button.

## Goals / Non-Goals

**Goals:**
- Rows that are correct for the aggregation rules and follow the servings live.
- A sheet that works without JavaScript (at the recipe's own servings) and closes three ways.
- The look of the human's reference (punched holes left, torn right edge) with ruled lines, in CSS.

**Non-Goals:** unit conversion, a persistent or printable list, a button in ungrouped recipes, any change to content, import or database.

## Decisions

### A pure function computes the rows

`src/lib/shopping-list.ts`:

```ts
shoppingList(lines: Line[], servings: number, recipeServings: number): { id: string; name: string; amount: string }[]
```

`Line` is the ingredient line type of `getRecipe` (only `id`, `name`, `quantity`, `unit` are read). `amount` is the joined text, `''` when no line of the ingredient has a quantity.

Algorithm: walk the lines in order; rows are keyed by `id` (insertion order = order of first appearance); inside a row, amounts are keyed by the unit's `name` (`null` unit is its own key), also in insertion order; a line with `quantity === null` creates the row but no amount; otherwise its quantity is added to the amount of its unit. Then each amount is `scaleQuantity(sum, servings, recipeServings)` → `formatAmount`, and the amounts are joined with `' + '`.

Reasons: summing the written quantities and scaling once keeps rounding out of the sums (1 g + 1 g at a quarter of the servings is 0,5 g, not 0,3 + 0,3); keying units by `name` works because the import requires unit names to be unique and `getRecipe` returns no unit id. Floating-point sums (0,1 + 0,2) are harmless: the result is rounded for display.

### Shared amount formatting

`formatAmount(quantity: number, unit: { name: string; plural: string | null } | null)` in `recipe-view.ts` takes an already scaled quantity, rounds it with `roundQuantity` and returns `"<quantity> <unit>"` (quantity alone without unit), as `amount()` of the page does today. The page's `amount(line)` becomes `scaleQuantity` + `formatAmount`; its behaviour (and the "Ingredients" and "Servings control" scenarios) does not change.

### The quantity "1" stays "1 cucchiaio"

The human's example reads "50 g + un cucchiaio". Writing "un/una" needs the grammatical gender of every unit, which the content has not (units have `name` and `plural`). The sheet writes "1 cucchiaio", the same as the recipe page, so the two never disagree. Adding a gender to the units would be a content-format change, out of scope; it can be a later change if the human wants the article.

### Notes are not shown

A note belongs to a line ("tritata", "solo il tuorlo"): lines with the same ingredient and unit are merged whatever their notes, and no note is shown, so 2 uova + 1 uovo (tuorlo) read "Uova 3", as the human specified. A yolk is written as `uova` in the content.

### Button and sheet markup

In `+page.svelte`, inside `{#if recipe.ingredients.some((l) => l.group !== null)}` (groups are all or none, so any line decides), after the heading row and before the first run:

- a `<button type="button" popovertarget="shopping-list">` with `<span aria-hidden="true">🛒</span> Lista della spesa`, right-aligned (`display: flex; justify-content: flex-end` wrapper);
- a `<section id="shopping-list" popover aria-labelledby=…>` with the `h2` "Lista della spesa", a close `<button type="button" popovertarget="shopping-list" popovertargetaction="hide" aria-label="Chiudi la lista della spesa">✕</button>`, and a `<ul>` of rows (`name` then `amount`).

A popover gives Esc and click-outside (light dismiss) with no script, and works without JavaScript, like the side menu. A small `ontoggle` focuses the close button on open, as in `SiteMenu.svelte`. The rows are `$derived` from `servings`, so the open sheet follows the control; the server renders them at the recipe's own servings. The page's `h1` stays the only `h1`. Opening the side menu closes the sheet (both are auto popovers).

The text constants go in `labels.ts` (`shoppingListLabel`, `closeShoppingListLabel`), as for the menu.

### The sheet is CSS only

All in the page's `<style>`, with the custom properties of `src/app.css` (`--color-paper`, `--color-line`, `--color-ink`); no image file, so the sheet scales to any height and width (the human asked for a sheet drawn in the site, not an image).

- **Ruled lines**: a `repeating-linear-gradient` of one `--color-line` line per row height, with `line-height` equal to that height and `background-attachment: local`, so the text sits on the rules and the rules scroll with it. Not squares: no vertical rules.
- **Holes**: a `mask-image` of a `radial-gradient` circle at the left, repeated vertically with `mask-repeat: repeat-y` and a fixed tile height, so the holes are truly transparent (the dimmed page shows through) rather than painted in a colour. Text starts to the right of a left padding that clears them.
- **Torn edge**: `clip-path: polygon(...)` with straight top, left and bottom and a right side of irregular points in percentages, so it adapts to any height. A `drop-shadow` filter on a wrapper is not needed: the popover is dimmed by `::backdrop`.
- **Size**: `max-height` about 80dvh with `overflow-y: auto`, `width: min(…, 90vw)`, centred by the popover's own centring.
- **No motion**: no `transition` or `animation`, so nothing changes under `prefers-reduced-motion` (ADR 0003).

No browser exists in the agents' environment, so the look is a manual step; the unit test checks the rules named in the "Sheet look" scenario in the component's source.

### Tests

- Unit: `shopping-list.test.ts` for every scenario of "Amounts of one unit are summed", "Different units are joined", "Ingredients without quantity", "Shopping list rows" (order, plain name) and "Rescaled"; `recipe-view.test.ts` for `formatAmount`; `page.test.ts` for the markup scenarios (button with emoji `aria-hidden`, position between heading and first subheading, none without groups or with only step groups, popover and close button, server-rendered row) and "Rules in the component" and "One definition" (read the source files).
- E2E: `e2e/recipe-page.spec.ts` gets a grouped recipe with the same ingredient in two groups, checked over HTTP for the button, the row "Uova 3" and its absence in an ungrouped recipe; `e2e/support.ts` already lets lines carry a `group`.

## Risks / Trade-offs

- [The look cannot be seen by the agents: the holes, the torn edge and the ruled text alignment may need a visual pass] → manual step in `README.md`; the Orchestrator asks the human to open the sheet before merging.
- [`mask` and `clip-path` support in older browsers] → the target is a current desktop and phone browser; without them the sheet is still a readable ruled rectangle.
- [Popover `::backdrop` click-outside closes also when the click hits the dimmed page's button] → standard popover behaviour, same as the side menu.
- ["un cucchiaio" not written] → decided above; reversible later.

## Migration Plan

None: no data, schema or content change. Rollback is a revert.
