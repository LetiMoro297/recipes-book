## MODIFIED Requirements

### Requirement: Box drawing
The recipe box SHALL be a drawing in three PNG layers on one canvas, in `src/lib/assets/home/`: `box.png` (the box without its lid, its inside visible), `box-lid.png` (only the lid, closed) and `box-lid-open.png` (only the lid, open, standing up behind the box). Each file SHALL be a PNG, 1200 × 900 px, 8 bits per channel or per palette index, with a transparent background, either RGBA (colour type 6) or indexed colour with alpha (colour type 3 with a `tRNS` chunk). The files are the human's final drawings (a wooden chest), made outside the project and compressed by palette reduction; replacing a file with a drawing that follows the geometry below SHALL need no change to the code. The geometry (tolerance ±10 px) is written once, in `src/lib/home-box.ts`, and the animation relies on it:

| Element | Position on the canvas (px) |
|---|---|
| Hinge line | horizontal, y 300, x 200–1000: where the closed lid is hinged (its back edge, which may be hidden behind its dome) and the bottom edge of the open lid |
| Opening | x 150–1050, y 300–390, covered by the closed lid |
| Open lid | between y 45 and the hinge |
| Body of the box | below the opening, down to y 855 at most |

The silhouette of the closed lid MAY be domed and rise above the hinge line, inside the 45 px margin; the closed lid's top edge is not part of the geometry. Nothing in `box.png` SHALL stick out of the closed lid's outline (cards and tabs stay below the hinge line), and the drawings keep about 45 px of transparent margin at the canvas edges. The three images SHALL be stacked on the same rectangle, in this order from back to front: the open lid, the box, the closed lid. They are served by the app itself as build assets, never as `data:` URLs.

#### Scenario: Files
- **WHEN** `src/lib/assets/home/` is read
- **THEN** it holds `box.png`, `box-lid.png` and `box-lid-open.png`, each a PNG of 1200 × 900 px with a bit depth of 8 and a colour type of 6 (RGBA) or 3 (indexed, with a `tRNS` chunk)

#### Scenario: Geometry written once
- **WHEN** `src/lib/home-box.ts` is read
- **THEN** it exports the canvas size (1200 × 900), the hinge line (y 300) and the opening rectangle (x 150, y 300, 900 × 90), and the home reads the zoom target from them

#### Scenario: Layers in the markup
- **WHEN** `GET /` is requested over HTTP
- **THEN** the box link holds exactly three `img` elements with `alt=""`, in the order open lid, box, closed lid, each with a `src` that is not a `data:` URL and `width="1200"` and `height="900"`; each `src` answers HTTP 200 with `Content-Type: image/png`

#### Scenario: Placeholders mark the geometry (manual)
- **WHEN** the three files are opened on a coloured background
- **THEN** `box.png` shows the body of the chest with its opening, `box-lid.png` a closed lid covering the opening and hinged on the hinge line (its domed silhouette may rise above it, inside the margin), and `box-lid-open.png` an open lid between y 45 and the hinge line whose bottom edge is on the hinge line, all inside the 45 px margin, on a transparent background, with no visible banding or noise from the compression
