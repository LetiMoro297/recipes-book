## Context

`src/routes/schedario/+page.svelte` renders one `.divider` per letter: a full-width block (a card edge) holding an inline-block tab `<span>` with the letter. The box is at most 42rem wide (`src/app.css`), so on a phone the divider is as wide as the screen minus the box padding, and on a desktop it is capped by the box.

## Decisions

### The position is a fraction, the width comes from the layout

Each letter has a position `p = index / 25`, with `A` = 0 and `Z` = 1 (index in `indexLetters`, `src/lib/card-index.ts`). A pure helper returns `p` for a letter. The step between consecutive letters is therefore always 1/25 of the travel, equal for every pair: the rule is equal steps, not a proportion of the old positions.

The tab's left edge is placed at `p × (divider width − tab width)`. That is `A` flush left (0), `Z` flush right (its right edge is the divider's right edge), and every step equal to (divider width − tab width) / 25.

The page passes `p` to the CSS (a custom property on the divider, set from the letter); CSS does the rest, with no script measuring widths and no number of pixels or percent in the code:

- the tab is pushed by `p` of the divider's width (a percentage margin refers to the containing block, the divider);
- and pulled back by `p` of its own width (a percentage translation refers to the tab itself).

Net position: `p × W − p × w = p × (W − w)`. The result does not depend on the tab's width, which varies with the letter (`W`, `M` are wider than `I`; `min-width` and padding).

Why not a fixed tab width with a `calc`: it would hard-code a number the human did not set and break if the tab's font or padding changes. Why not JavaScript: the page is rendered on the server and must be right before hydration and with JavaScript disabled; CSS also follows resizes and rotations for free.

### Narrow and wide screens

The maximum shift is not chosen: it is (divider width − tab width), whatever that is.

- 360 px wide: the divider is about 360 px minus the page margin, the box border and padding; the travel is that minus the tab's width, and each step is 1/25 of it. Adjacent letters are on different dividers (different rows), so tabs closer than their width never overlap.
- 1280 px wide: the box is capped (42rem), so the divider is as wide as at that cap; the travel and the step do not grow with the screen.

### Letters not in `A`–`Z`

None appear: `fileCards` always yields the 26 dividers `A`–`Z` and no other (`card-index`, "Letter dividers"). For safety the helper returns 0 for any other letter (tab at the left, as today); no error and no extra rule.

### Layout of the rest

Divider line, colours, tab size and the recipe tabs are unchanged. A recipe tab's animation starts from the recipe tab, not the divider, so the card motion is not affected.

## Risks

None known. If the tab's `min-width` or padding change, the rule still holds because the tab's own width is part of the formula.
