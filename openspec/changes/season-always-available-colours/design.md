## Context

`.season li.on` in `src/routes/ingredienti/[id]/+page.svelte` marks selected months: `border-color: var(--accent)`, `background: var(--accent-soft)`, `color: var(--color-ink)`, bold. An ingredient without months already gets `.on` on all 12 cells (`seasonCells`), so one rule covers both cases.

## Decisions

- **Only the text colour changes**: `.season li.on` gets `color: var(--accent)` instead of `var(--color-ink)`. Border, background and weight stay. Reason: it is the human's decision; the strip already has a clear shape for selected months.
- **Same token, no new one**: `--accent`, as the border, the badge and the top rule, so the colour follows the diet with no extra code.
- **No markup or data change**: the text colour is a CSS-only matter, so "Season all year" (no months identical to 12 months) is untouched.
- **Verification is manual**: the e2e tests read HTTP HTML and never compute styles, so the colour is a manual README step (like the existing accent steps). No unit or e2e test changes; existing ones must still pass.
- **Contrast** (assumption): `--accent` on `--accent-soft` is a decorative reinforcement; the season is also conveyed by border, background, weight and the accessible text. The Generator reports it if the diet-none or yellow accent looks hard to read.

No new dependency.
