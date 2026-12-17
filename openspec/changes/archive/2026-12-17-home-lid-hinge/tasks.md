## 1. Geometry and timing

- [x] 1.1 `src/lib/home-box.ts`: export `lidTopY` (140) next to `hingeY`, and `lidPhases` (`{ closed: { from: 0, to: 0.6 }, open: { from: 0.3, to: 1 } }`, fractions of `lidMs`), with a short comment each (design.md, "Timing written once" and "Closed lid's top edge")
- [x] 1.2 `src/lib/home-box.test.ts`: the test "writes the geometry once" also checks `lidTopY` is 140; a new test checks `lidPhases` (the closed lid starts at 0, the open lid ends at 1, the open lid starts before the closed lid ends, every `from` < `to`). Check it fails with a gap between the phases, then passes. Run `npm run test:unit`

## 2. Animation

- [x] 2.1 `src/routes/+page.svelte`: the closed lid's `transform-origin` is its top edge (`calc(140 / 900 * 100%)`, comment pointing to `lidTopY`); the open lid's stays on the hinge line. In `open()` start both lid animations at once, with `delay` and `duration` computed from `lidMs` and `lidPhases` (closed lid `ease-in`, open lid `ease-out`, both `fill: 'forwards'`), wait for both to finish, then zoom as now (the zoom, `reset()` and the click decision unchanged)
- [x] 2.2 Run `npm run test:e2e -- e2e/home.spec.ts` and `npm run test:unit` (`src/routes/page.test.ts`): they must pass unchanged. Look at the opening in a browser if one is available; otherwise say in the hand-over that it was not seen (the human checks it by eye)

## 3. Documentation

- [x] 3.1 `README.md`: in "Home" → "Final drawings fit the geometry" add the closed lid's top edge (y 140); rewrite the manual step "Open and land" as in the spec scenario (the lid turns on its back hinge: front edge rises and goes back, top of the dome never moves down, the open lid already rises from the back edge while the closed lid withdraws, never a moment without a lid, one motion of about 0.5 s, then the zoom); in the redraw notes mention `lidTopY` (the dome's top) next to the geometry in `src/lib/home-box.ts`

## 4. Checks

- [x] 4.1 Run the local checks: `npm run lint`, `npm run format:check`, `npm run check`, `npm run test:unit`
