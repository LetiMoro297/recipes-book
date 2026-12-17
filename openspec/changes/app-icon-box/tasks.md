## 1. Drawing and rendering

- [ ] 1.1 Sample the main colours of `src/lib/assets/home/box-lid.png` and `box.png` (wood browns, brass, rose, leaf green) with a throwaway script in `$TMPDIR`, deleted when done; write them down as hex values for the SVG (design.md, "What the drawing shows")
- [ ] 1.2 Draw `scripts/app-icon.svg` (512 × 512, paper-coloured background `#fbf3e2` over the whole canvas, the closed chest inside the circle of radius about 200 px around the centre; domed lid, at most one rose, no text; plain shapes only)
- [ ] 1.3 Write `scripts/render-app-icons.ts` and the npm script `icons:render` (design.md, "One SVG source, one script"): it renders the SVG to `static/icons/icon-192.png`, `icon-512.png` and `icon-maskable-512.png` as 8-bit indexed PNG, and prints the size of each. Run it; run it again and check with `git status`/`cmp` that the files are byte-identical; each file is at most 20 KB

## 2. Test

- [ ] 2.1 `src/lib/app-icons.test.ts`, following the scenarios "Files are small and opaque", "Maskable chest inside the safe zone" and "Every icon draws something": header and chunks with `node:fs`, pixels with `sharp`. Check that it fails on the old placeholder files (restore them for a moment with `git checkout HEAD -- static/icons`, then render again), then passes on the new ones. Run `npm run test:unit`
- [ ] 2.2 `e2e/pwa.spec.ts` needs no change (the manifest and the sizes are the same); run `npm run test:e2e -- e2e/pwa.spec.ts`

## 3. Documentation

- [ ] 3.1 `README.md`: in the description, a short sentence on the icons: the chest is `scripts/app-icon.svg`, `npm run icons:render` rewrites the three PNG files in `static/icons/`, the maskable chest must stay inside the central circle of 80%. In "Manual steps" → "Install as a PWA", the manual scenario "Icons look like the chest": the installed app and the install prompt show the chest icon

## 4. Preview for the human

- [ ] 4.1 In `.cache/app-icon-box/` build the preview image (design.md, "Preview for the human"): 512 icon, maskable, maskable under a circular mask, 192 icon at 48 px. Look at it yourself first (the chest must read at 48 px, nothing cut by the mask, no fringes). Name its absolute path and the three file sizes in the hand-over; the human approves it before the merge

## 5. Checks

- [ ] 5.1 Run the local checks: `npm run lint`, `npm run format:check`, `npm run check`, `npm run test:unit`; `npm run build` and check that `sharp` does not appear in the built output
