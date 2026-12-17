## Context

- The three layers are imported by `src/routes/+page.svelte` with `?no-inline` and stacked; the page, the animation and the tests of the markup do not depend on the content of the files. The geometry is in `src/lib/home-box.ts` and in the requirement "Box drawing" of `cookbook-home`.
- The human copies the final drawings, uncommitted, over the placeholders in the worktree before the Generator starts. They are 1200 × 900 PNG; the human keeps the originals outside the repository.
- `src/lib/home-box.test.ts` reads each file and requires colour type 6 (RGBA), bit depth 8.

## Goals / Non-Goals

**Goals:**
- The final drawings in place, fitting the geometry, as light as possible with no visible quality loss.
- A way to repeat the compression for a future redraw.

**Non-Goals:**
- Changing the animation, the page, the colours of other pages, the app icons.
- Deciding what happens if the drawings do not fit the geometry: that is the human's choice.
- A build-time image pipeline: the files are compressed once, in the repository.

## Decisions

### Geometry check comes first

The Generator measures each drawing (bounding box of the non-transparent pixels, size, alpha) against "Box drawing": canvas 1200 × 900, hinge line y 300 at x 200–1000 (±10 px; the closed lid is hinged there, but its domed silhouette may rise above it, inside the margin), opening x 150–1050, y 300–390 covered by the closed lid, open lid between y 45 and the hinge, body down to y 855, about 45 px of transparent margin, nothing of `box.png` above the hinge line. If something does not fit, the Generator stops and asks the Orchestrator, who asks the human: adapt the geometry (the Planner revises the spec and `home-box.ts`'s numbers) or retouch the drawings. The plan does not choose.

Why first: compressing a drawing that then has to be retouched is wasted work, and the geometry decision may change the spec text the later tasks update.

### Palette reduction with `sharp`

The files are rewritten with `sharp(...).png({ palette: true, colours: 256, dither: 1, effort: 10 })`: indexed colour (8-bit palette) with an alpha value per palette entry (a `tRNS` chunk), same 1200 × 900 canvas. Alternatives: lossless re-compression only (the fallback if the human rejects the comparison; far smaller gain on a painted drawing); WebP or AVIF (the spec, the tests and the three later changes rely on PNG; the human chose PNG).

Indexed colour with alpha is not RGBA, so the requirement "Box drawing" and its test change: a file is PNG, 1200 × 900, bit depth 8, colour type 6 (RGBA) or 3 (indexed, with a `tRNS` chunk). Colour type 6 stays allowed because the lossless fallback keeps it, and because a future redraw may be left uncompressed.

### The script `scripts/compress-home-box.ts`

Kept minimal, in the style of the other scripts (run by Node, which strips the types): `node scripts/compress-home-box.ts <source-dir>` reads `box.png`, `box-lid.png` and `box-lid-open.png` from `<source-dir>` and writes the compressed files into `src/lib/assets/home/`, never into `<source-dir>`. With `--lossless` it keeps the colours and only recompresses (the fallback). It prints the size of each file before and after. No options beyond that.

Why a source directory and not in place: the compression is lossy, so running it twice on its own output would degrade it. The uncompressed originals are therefore kept in a git-ignored folder (`.cache/home-box/original/`, `.cache/` is already in `.gitignore`) and a redraw is compressed from them. An npm script `home-box:compress` runs it.

### The comparison for the human

The Generator builds, in `.cache/home-box/` (git-ignored, inside the worktree), a side-by-side image of the original and the compressed box (the three layers composited on the site's paper colour) with at least one zoomed detail (for example the lid's lettering or wood grain, whatever shows banding best), and names its absolute path in the hand-over. The human approves it before the merge. It is a task and not a spec scenario: it is a one-off decision, not behaviour of the product. If the human rejects it, the Generator reruns the script with `--lossless` and commits that instead.

### Dev dependency `sharp`

Purpose: PNG palette quantisation (libimagequant) and compositing for the comparison, and later (`app-icon-box`) rendering the app icons. Why not existing code or the standard library: Node has no PNG encoder with palette reduction; writing one is out of proportion. It is a dev dependency, imported only by `scripts/`, never by `src/`, so it is not in the build and not shipped (`npm ci --omit=dev` skips it). Its native binaries come as prebuilt optional packages, so no compilation (unlike `better-sqlite3`, see README); the Generator checks that `package-lock.json` lists the Linux binaries CI needs.

### The final drawings replace the placeholders in the spec

The requirement stops saying that the repository ships placeholders and that they mark the geometry; the manual scenario about the placeholders becomes a manual scenario about the final drawings (on a coloured background the three files show a closed chest, the open lid and the body, inside the geometry and the margin). "Replacing a file with a drawing that follows the geometry SHALL need no change to the code" stays: it is what makes a future redraw cheap. The manual scenario keeps its old name "Placeholders mark the geometry (manual)" only because OpenSpec requires a MODIFIED requirement to keep its scenario names; its content is the final-drawings check.

## Risks / Trade-offs

- Dithering on a painted drawing can leave visible noise in smooth areas or banding in gradients → the comparison with a zoomed detail is the human's gate; the fallback is lossless.
- The zoom of the home blurs the box anyway (accepted, `home-box-drawing`), so noise matters mostly at rest.
- Quantisation changes the colours slightly; the three layers are quantised separately, so a colour shared between layers may differ a little where they touch → the comparison shows the three composited, to catch it.
