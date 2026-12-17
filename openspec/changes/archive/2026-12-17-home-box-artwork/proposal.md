## Why

The home still shows placeholders that only mark the geometry of the recipe box. The human has drawn the final artwork: a wooden chest, in three PNG layers. They are large files, so they are compressed with palette reduction (about 256 colours with dithering) to keep the home light.

## What Changes

- The human's drawings replace `src/lib/assets/home/box.png`, `box-lid.png` and `box-lid-open.png`. They are checked against the geometry of `src/lib/home-box.ts` and the "Box drawing" requirement (canvas, hinge line, opening, 45 px margin, transparency). If they do not fit, the Generator stops and asks: the human chooses between adapting the geometry and retouching the drawings.
- The three files are compressed with palette reduction (about 256 colours, dithering). They stay PNG, 1200 × 900, with transparency, as indexed colour with alpha. The spec allows this instead of requiring 8-bit RGBA, and the test that checks the files follows.
- `sharp` is added as a dev dependency, used only by a development script, never shipped to the site. The script `scripts/compress-home-box.ts` (minimal, kept for future redraws) writes the compressed files.
- Before the merge the human approves a before/after comparison made by the Generator. Fallback if rejected: lossless compression only.
- The spec no longer describes placeholders: the files are the final drawings. `README.md` follows.

Out of scope: the lid animation (`home-lid-hinge`), the colours of the top view and of `/schedario` (`card-index-wood`), the app icons (`app-icon-box`), the home title font. No change to the page, to `home-box.ts` (unless the human decides to adapt the geometry), to the animation or to the tests of the markup.

## Dependencies

None. `home-lid-hinge`, `card-index-wood` and `app-icon-box` depend on this change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `cookbook-home`: "Box drawing" (the files may be indexed colour with alpha; they are the final drawings, not placeholders).

## Impact

- Changed: the three PNG files of `src/lib/assets/home/`, `src/lib/home-box.test.ts` (the "Files" test), `package.json` and `package-lock.json` (`sharp`, an npm script), `README.md`.
- New: `scripts/compress-home-box.ts`.
- No new runtime dependency; one new dev dependency (`design.md`). No new ADR: nothing in the product decisions changes.
