## 1. Lid motion as pure functions

- [ ] 1.1 In `src/lib/home-box.ts`, complete the geometry (whole hinge line, open lid's top edge) and update the comments that mention the collapse; update the "geometry written once" test
- [ ] 1.2 Derive the camera and `lidOpenAngle` from the geometry (`design.md`, "One camera recovered from the drawings"); test that the angle is about 144°
- [ ] 1.3 Add the function from angle and box size to each lid's transform and `shown`; test every scenario of "Box lid motion computation" by applying the transforms to the points given there

## 2. Home page

- [ ] 2.1 In `src/routes/+page.svelte`, replace the two `scaleY` animations with keyframes built from the function (one shared duration and easing), at a list of angles exported by `home-box.ts`, and remove `lidPhases` with its test; test that the listed angles are at most 3° apart and run from 0 to `lidOpenAngle`
- [ ] 2.2 Replace the lids' CSS: origin at the top left corner, open lid hidden with `visibility` at rest, clip to the drawing; no position of the geometry left in the page
- [ ] 2.3 Check by reading that `reset()` restores the closed box, that reduced motion still skips the animation, and that the zoom code is unchanged; run `npm run test:e2e -- e2e/home.spec.ts`

## 3. Documentation

- [ ] 3.1 `README.md`: in the redraw notes, remove the remark that `lidTopY` and `hingeY` also appear in the page's CSS
- [ ] 3.2 `docs/manual-steps.md`, "Open and land": describe the 3D motion as in the spec, and how to slow it down (Chrome DevTools, Animations panel, 10%)

## 4. Checks

- [ ] 4.1 Run the local checks (`docs/conventions.md`): lint, formatting, types, unit tests
