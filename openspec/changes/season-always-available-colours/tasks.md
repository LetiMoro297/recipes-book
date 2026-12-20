## 1. Style

- [ ] 1.1 In `src/routes/ingredienti/[id]/+page.svelte`, set `.season li.on` text colour to `var(--accent)`; leave border, background, weight and unselected cells unchanged
- [ ] 1.2 Open an ingredient with months, one without, and one per diet (`npm run dev`) and check the three manual scenarios in the spec

## 2. Docs and checks

- [ ] 2.1 Update the README manual step "Strip highlighted": selected cells have the initials in the diet accent colour, unselected ones do not; without months all 12 are so
- [ ] 2.2 Run the local checks (lint, formatting, types, unit tests) and the e2e file `e2e/ingredient-page.spec.ts`; they need no change
