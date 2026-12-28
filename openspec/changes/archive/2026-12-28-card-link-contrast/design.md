## Context

`src/app.css` already maps `--accent-ink` per `data-diet`; both cards carry `data-diet`.

## Goals / Non-Goals

**Goals:** readable card links for the three diets.

**Non-Goals:** see "Out of scope" in `proposal.md`.

## Decisions

- Change only the `color` of the two link rules to `var(--accent-ink)`: the token exists for text on soft backgrounds, so no new colour or shared class is needed.
- Tests in `src/app.css.test.ts`, next to the other colour checks: one contrast loop over `diets` (it serves both cards), and one source check that both link rules use `var(--accent-ink)`. No browser test.
- Contrast is measured against `--accent-soft`, as the existing requirements do; the faint ruled lines are not counted.
