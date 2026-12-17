## 1. Colour

- [x] 1.1 `src/app.css.test.ts`, test "draws the card index box and its top view in the colours of the chest, plain": change the line `expect(color('--box-cream')).toBe('#d3c6ae');` to `expect(color('--box-cream')).toBe('#efe4cf');`. Change nothing else in the test (the contrast line stays). Run `npm run test:unit -- src/app.css.test.ts 2>&1 | tail -n 30`: it must fail on that line
- [x] 1.2 `src/app.css`: change `--box-cream: #d3c6ae;` to `--box-cream: #efe4cf;`. Replace the comment above the two box properties (`/* Colours of the chest drawing (home/box.png): the card index box and its top view. */`) with `/* Card index box and its top view: the wood of the chest drawing (home/box.png), a light cream chosen by the human. */`. Do not touch `--box-wood` or any other line
- [x] 1.3 Run `npm run test:unit -- src/app.css.test.ts 2>&1 | tail -n 30`: it passes, including the contrast check (about 9.2:1)

## 2. Checks

- [x] 2.1 Check that no other file reads the old value: `grep -rIn -i "d3c6ae" src README.md docs` prints nothing (the main spec still has it until the change is archived: expected)
- [x] 2.2 Run the local checks: `npm run lint`, `npm run format:check`, `npm run check`, `npm run test:unit` (all pass). No end-to-end test reads colours: none to run

## Note for the human (not a task)

Before the merge, the human builds and starts the app (`npm run build && npm start`) and looks at the home zoom and `/schedario` at 1280 px and at 360 px: the inside is the same lighter cream in both, still distinct from the page background, no flash at the landing, text readable. The Generator and the Evaluator do not do this look (no browser).
