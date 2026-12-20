## 1. Style

- [x] 1.1 In `src/routes/ingredienti/[id]/+page.svelte`, set `.season li.on` text colour to the diet accent; leave border, background, weight and unselected cells unchanged
- [x] 1.2 In `src/app.css`, add `--diet-vegan-ink`, `--diet-vegetarian-ink` and `--diet-none-ink` next to the other diet tokens (values in `design.md`), and set `--accent-ink` with `--accent` and `--accent-soft` in each `data-diet` rule
- [x] 1.3 Use `var(--accent-ink)` instead of `var(--accent)` for the text colour of `.season li.on`
- [x] 1.4 Compute the contrast ratio of each `--diet-*-ink` on its `--diet-*-soft` and check it is at least 4.5:1; report the three ratios in the hand-over
- [ ] 1.5 Open an ingredient with months, one without, and one per diet (`npm run dev`) and check the manual scenarios in the spec

## 2. Docs and checks

- [x] 2.1 Update the README manual step "Strip highlighted": selected cells have the initials in the diet accent colour, unselected ones do not; without months all 12 are so
- [ ] 2.2 Update that README step: the initials are in the darker shade of the diet colour, readable on the pale background
- [ ] 2.3 Run the local checks (lint, formatting, types, unit tests) and the e2e file `e2e/ingredient-page.spec.ts`; they need no change
