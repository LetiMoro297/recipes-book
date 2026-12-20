## Context

`.season li.on` in `src/routes/ingredienti/[id]/+page.svelte` marks selected months: `border-color: var(--accent)`, `background: var(--accent-soft)`, `color: var(--color-ink)`, bold. An ingredient without months already gets `.on` on all 12 cells (`seasonCells`), so one rule covers both cases.

## Decisions

- **Only the text colour changes**: `.season li.on` gets `color: var(--accent-ink)` instead of `var(--color-ink)`. Border, background and weight stay. Reason: it is the human's decision; the strip already has a clear shape for selected months.
- **A darker text token, not `--accent`**: `--accent` on `--accent-soft` fails WCAG contrast (vegan 4.3:1, none 3.6:1, vegetarian 2.6:1), and the 0.875rem labels are small text (4.5:1 needed). So each diet gets `--diet-<diet>-ink`, a darker shade of the same hue, and the page exposes it as `--accent-ink`, next to `--accent` and `--accent-soft`, following the existing pattern in `src/app.css` (diet tokens in `:root`, page tokens set by `data-diet`). The colour still follows the diet with no extra code.
- **Values** (contrast on the diet's `--accent-soft`, WCAG relative luminance; each is the lightest shade of the same hue and saturation that reaches 4.5:1):

  | Diet | `--accent` (ratio) | `--diet-*-ink` | on `--accent-soft` |
  |---|---|---|---|
  | vegan | `#2f7a3b` (4.3) | `#2d7438` | 4.60 |
  | vegetarian | `#7a9a22` (2.6) | `#576e18` | 4.63 |
  | none | `#b4502c` (3.6) | `#994425` | 4.65 |

  The Generator recomputes the ratios when it picks the final values; the requirement is ≥ 4.5:1, the hue stays that of the diet.
- **No markup or data change**: the text colour is a CSS-only matter, so "Season all year" (no months identical to 12 months) is untouched.
- **Verification**: the e2e tests read HTTP HTML and never compute styles, so the colour is a manual README step (like the existing accent steps). The contrast is checked by computing the ratio of the three value pairs, reported in the Generator's hand-over. No unit or e2e test changes; existing ones must still pass.

No new dependency.
