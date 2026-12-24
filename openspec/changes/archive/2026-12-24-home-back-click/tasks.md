## 1. Fix

- [x] 1.1 Add to `src/lib/home-box.ts` the pure function that says whether a Back is pending (design.md), with unit tests in `home-box.test.ts` for the cases of the scenario "Pending Back"
- [x] 1.2 In `src/routes/+page.svelte` fill `backPending` of `boxClick` with it; the unit tests of the home still pass

## 2. Docs

- [x] 2.1 In `docs/manual-steps.md` replace the step "Box click while Back is loading" with the two scenarios "Box click while Back is loading" and "Another link, then the box, while Back is loading"
