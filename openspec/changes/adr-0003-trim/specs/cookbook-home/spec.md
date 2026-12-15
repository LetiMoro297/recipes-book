## REMOVED Requirements

### Requirement: Embroidered title
**Reason**: it required nothing from another origin and a title that fits at 360 pixels with no horizontal scrolling, which are the removed ADR 0003 decisions. The rest is re-stated as "Embroidered home title": OpenSpec cannot drop a scenario from a modified requirement, so the requirement is renamed.
**Migration**: "Embroidered home title".

## ADDED Requirements

### Requirement: Embroidered home title
The top of the home SHALL show the site name "Ricettario collaborativo" (`siteName`, `src/lib/site.ts`) as the page's only `h1`, read by assistive technology as that exact text. It SHALL look vintage and embroidered in pastel thread: a system font (the serif stack of `src/app.css`) with a stitch effect drawn with inline SVG and/or CSS. The thread colours SHALL be CSS custom properties named `--thread-<name>` in `src/app.css`, used by the title instead of repeated values. No font file, `@font-face`, image file or `data:` URL is used.

#### Scenario: Title markup
- **WHEN** the home is rendered
- **THEN** it has exactly one `h1`, whose text read by assistive technology is "Ricettario collaborativo"; any decorative drawing inside it is hidden from assistive technology (`aria-hidden="true"`)

#### Scenario: Thread colours defined once
- **WHEN** `src/app.css` and the home are read
- **THEN** `src/app.css` defines at least two `--thread-<name>` custom properties, and the home's title uses them through `var(--thread-…)`, with no colour value written in the home's markup or style

#### Scenario: No image and no font file
- **WHEN** `GET /` is requested over HTTP and every stylesheet it links is requested
- **THEN** the HTML has no `img` element and no `data:` URL, and no `@font-face` is declared

#### Scenario: Embroidered look (manual)
- **WHEN** the home is opened at 1280 pixels wide
- **THEN** the title reads as "Ricettario collaborativo" embroidered on the page in pastel thread, with visible stitches, vintage, readable at a glance; manual step in `README.md`

## MODIFIED Requirements

### Requirement: Recipe box link
Below the title the home SHALL show a vintage recipe box, drawn with inline SVG and/or CSS in the paper cookbook palette (custom properties of `src/app.css`), with no image file and no `data:` URL. The box SHALL be one plain link to `/schedario` (`cardIndexPath`) with the accessible name "Apri lo schedario" (defined once in `src/lib/labels.ts`) and no visible text; its drawing is hidden from assistive technology. It is reachable with the Tab key and shows a visible focus indicator. Without JavaScript, activating it opens `/schedario`. At 1280 pixels wide the box is about 24rem wide and centred. Apart from the opening animation, nothing on the home moves.

#### Scenario: Link markup
- **WHEN** `GET /` is requested over HTTP
- **THEN** the page content has exactly one link, with `href="/schedario"` and `aria-label="Apri lo schedario"`, whose content is only drawing hidden from assistive technology (no visible text)

#### Scenario: Label defined once
- **WHEN** `src/lib/labels.ts` and the home are read
- **THEN** "Apri lo schedario" is defined in `src/lib/labels.ts` and not written in the home

#### Scenario: Keyboard (manual)
- **WHEN** the home is opened and Tab is pressed until the box has focus, then Enter is pressed
- **THEN** the box shows a visible focus indicator and Enter opens it as a click does; manual step in `README.md`

#### Scenario: Without JavaScript (manual)
- **WHEN** JavaScript is disabled in DevTools, the home is reloaded and the box is clicked
- **THEN** `/schedario` opens; manual step in `README.md`

#### Scenario: Size and look (manual)
- **WHEN** the home is opened at 1280 and at 360 pixels wide
- **THEN** at 1280 pixels the box is about 24rem wide, centred under the title, and reads as a closed vintage recipe box in the cookbook palette; nothing moves while the page is idle or the pointer hovers it; manual step in `README.md`
