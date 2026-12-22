## Context

Both front ends read answers with `parseAnswer` (trimmed). The terminal asks every recipe field, also again after a check error, through `askField`. The site leaves a field screen through `submit` (`wizard.ts`), rendered by `FieldScreen.svelte`. Only the recipe has a `title` field.

## Goals / Non-Goals

**Goals:** one casing rule, used by both front ends; no new draft state.

**Non-Goals:** casing in `parseAnswer`, `parseRecipeDraft`, `checkAddition` or the import.

## Decisions

- **Pure module `src/lib/add-content/title-case.ts`** for the kept and suggested titles. It is browser-safe, so both front ends use it.
- **Whole-title choice, not word by word.** One question in both front ends. A title mixing proper names and wrong capitals is fixed by retyping it and keeping it.
- **Applied in the front ends only.** The server must not rewrite a title the person chose to keep, and it cannot tell a confirmed one.
- **Initial**: in `submit` (site) and `askField` (terminal), for the `title` field only.
- **Suggestion on the site** is transient state of `FieldScreen`, shown inline, not a new flow screen: the flow, progress and draft stay as they are. Focus moves to the first button, so keyboard and screen reader users notice it. Texts go in `labels.ts`.
- **Ask at every "Avanti"** rather than remembering the confirmation: no flag to keep consistent with the title.

## Risks / Trade-offs

- A title stored by "Precedente" or by an older browser draft may reach the save without the question → accepted: the summary shows it and passing the title screen with "Avanti" asks.
- The click interaction is not covered by unit tests → manual step in `docs/manual-steps.md`.
- `index_title` must match the title's case → it is asked after the title; if the title changes later, the existing check reports it.
