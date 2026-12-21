## Decisions

- **Content check.** Every rule of the ADR is in the main specs: photos in git in `content/photos/` (`content-files`); shrinking to 1200 px, WebP quality 80, no metadata, original replaced, 400 000 byte limit (`content-import`); the original kept only in the git-ignored inbox `data/photos/` (`content-files`, `content-import`). The ADR's reasons are not in the specs; the human decided to drop them.
- **Links.** The only link in product docs is `docs/content.md` (Photos bullet): removed without replacement, as the sentence reads fine and the rules follow it. No other ADR, `README.md` or spec links to it; process documents do not either. `docs/roadmap.md` is left to the Orchestrator. Besides `docs/content.md` and `docs/roadmap.md`, one comment in `src/lib/server/content/shrink-photos.ts` cited the ADR and now cites the `content-import` spec.
- **Spec delta.** None: documentation only, no behaviour change. No new runtime dependency, no ADR.
