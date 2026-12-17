## Why

The inside of the `/schedario` box and of the home zoom's top view (`--box-cream`, `#d3c6ae`) looks too dark. The human chose a lighter cream, between the cream of the chest drawing and the paper of the site: `#efe4cf`.

## What Changes

- `src/app.css`: `--box-cream` changes from `#d3c6ae` to `#efe4cf`. The frame `--box-wood` stays `#775438`.
- `src/app.css.test.ts`: the test of the box colours checks the new value. The contrast check of `--color-ink` on `--box-cream` stays (4.5:1 minimum); it still holds: `#4a3426` on `#efe4cf` is about 9.2:1.
- Spec `card-index`, "Card index appearance": the value of `--box-cream` and the origin of the colours (the wood from the drawing, the cream chosen by the human).

Nothing else changes: the two pages already use `var(--box-cream)` and write no colour value, so the box and the top view stay identical at the landing (no flash). No change to `README.md` (its steps say "plain cream inside", with no value) or to the `cookbook-home` spec (it names the property, not the value).

Out of scope: the frame colour, the page paper palette, dividers, tabs and index cards, geometry or timing of the animations, the app icons, any texture or pattern of the box. No new ADR: a visual choice that the spec records.

## Dependencies

None.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `card-index`: "Card index appearance" (the value of `--box-cream`).

## Impact

- Changed: `src/app.css` (one value), `src/app.css.test.ts` (one expected value).
- No new dependency, no change to markup, behaviour, geometry or animation.
