## 1. Setup

- [x] 1.1 Check that the human's three drawings are in `src/lib/assets/home/`, uncommitted (`git status`), as PNG 1200 × 900. If they are missing, stop and ask the Orchestrator. Copy them to `.cache/home-box/original/` (git-ignored): these are the uncompressed originals, never committed
- [x] 1.2 `npm install --save-dev sharp`; check that `package-lock.json` lists the Linux binaries (`@img/sharp-linux-*`) and that `npm ci --silent` still works. Only `package.json` and the lock file change (design.md, "Dev dependency `sharp`")

## 2. Geometry check

- [x] 2.1 Measure the three originals with `sharp` (a throwaway script in `$TMPDIR`, deleted when done) against the requirement "Box drawing" and `src/lib/home-box.ts` (design.md, "Geometry check comes first"): size, transparency, 45 px margin, hinge line (y 300, x 200–1000; the closed lid's dome may rise above it, inside the margin), opening (x 150–1050, y 300–390) covered by the closed lid, open lid between y 45 and the hinge, body down to y 855, nothing of `box.png` above the hinge line. Look at the files on a coloured background too. If something does not fit by more than the tolerance, stop and ask the Orchestrator with the measured numbers: the human chooses between adapting the geometry and retouching the drawings. Do not decide it

## 3. Compression

- [x] 3.1 Write `scripts/compress-home-box.ts` and the npm script `home-box:compress` (design.md, "The script"): `node scripts/compress-home-box.ts <source-dir> [--lossless]`; it reads the three files from the source directory, writes them into `src/lib/assets/home/`, prints before/after sizes. No test of the script itself: its result is checked by 4.1
- [x] 3.2 Run it on `.cache/home-box/original/`; look at the three results on a coloured background (no banding or noise, transparency intact, edges clean)

## 4. Test and spec

- [x] 4.1 `src/lib/home-box.test.ts`: the "Files" test follows the scenario "Files": signature, `IHDR` 1200 × 900, bit depth 8, colour type 6, or colour type 3 with a `tRNS` chunk (read the chunks with `node:fs`). Check that it fails on a file of another size or colour type, then passes. Run `npm run test:unit`
- [x] 4.2 Check that `src/routes/page.test.ts` and `e2e/home.spec.ts` need no change (they do not read the files); run `npm run test:e2e -- e2e/home.spec.ts`

## 5. Documentation

- [x] 5.1 `README.md`: in the description of the home, the layers are the final drawings (remove "placeholders until the final drawings replace them"); explain in a few lines how to redraw: keep the uncompressed originals, run `npm run home-box:compress -- <source-dir>`, then the geometry rules. In "Manual steps" → "Home", "Size and look" reads as a wooden chest, and the manual scenario "Final drawings fit the geometry" is covered; check "Open and land" against the real drawings (the lid and the zoom), but change the animation only if it is wrong for a reason of this change, otherwise report it to the Orchestrator (it belongs to `home-lid-hinge`)

## 6. Comparison for the human

- [x] 6.1 In `.cache/home-box/` build a side-by-side image: original on the left, compressed on the right, the three layers composited on the site's paper colour, with at least one zoomed detail (design.md, "The comparison for the human"). Name its absolute path, and the file sizes before and after, in the hand-over. The human approves it before the merge; if they reject it, rerun the script with `--lossless` on the originals, redo 3.2 and 4.1, and report the new sizes

## 7. Checks

- [x] 7.1 Run the local checks: `npm run lint`, `npm run format:check`, `npm run check`, `npm run test:unit`; `npm run build` and look for `data:` in the home's HTML and for `sharp` in the built output (there must be none)
