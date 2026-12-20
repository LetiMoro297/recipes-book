## Why

Photos from a phone are big. Today the human must put each file in `content/photos/<kind>/` under the right name, and the import replaces it there: the original is lost. With a git-ignored drop folder, `data/photos/`, the human keeps their originals untouched, and the import produces the small, metadata-free WebP files that go in git (`content/photos/`).

## What Changes

- New git-ignored drop folder `data/photos/` (`recipes/` and `ingredients/`, files named `<id>.<ext>`, as in `content/photos/`). Its place is configurable (`PHOTOS_INBOX_PATH`).
- `npm run content:import` shrinks each photo found there (same rules as today: orientation applied, metadata removed, longest side at most 1200 px, WebP quality 80, at most 400 000 bytes) and writes `<id>.webp` to `content/photos/<kind>/`. The original in `data/photos/` is never changed or deleted.
- A photo already imported is skipped: when `content/photos/<kind>/<id>.webp` exists and is not older than the file in `data/photos/`, nothing is written, so a second import changes no file. A newer file in `data/photos/` replaces the WebP.
- The photos in `content/photos/` are still checked and, when not already in final form, shrunk in place, as today.
- Same checks and all-or-nothing rule as for the photos in `content/photos/`: unknown id, wrong kind, two files for one id, wrong extension, unreadable image, too heavy, wrong place; on any error no photo file is written.
- Templates, `README.md` and `docs/content.md` say to drop photos in `data/photos/`.

Out of scope:

- Process documents (`AGENTS.md`, `docs/agents/`, `.claude/`); see "For the human".
- Editing or removing ADR 0004 (change `remove-adr-0004`).
- Other input formats (HEIC, GIF), other sizes, cropping, the photo layout on the pages.
- Deleting from `content/photos/` a photo whose original left `data/photos/`.

## Dependencies

None. `remove-adr-0004` and `review-adrs` depend on this change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `content-files`: "Photo inbox" (new), "Photo files in git" (templates name `data/photos/`), "Configurable paths" (new `PHOTOS_INBOX_PATH`).
- `content-import`: "Photo inbox import", "Photo inbox skipped when up to date", "Photo inbox checks" (new).

## Impact

`src/lib/server/content/` (`paths.ts`, `read.ts`, `validate.ts`, `shrink-photos.ts`, `import.ts`, `command.ts` if it passes the paths), the templates and the two ingredient files with a photo comment, `templates.test.ts`, `README.md`, `docs/content.md`. No new dependency, no migration, no change to the database or to the photo route.

## For the human

Process documents to update after the session (this change does not touch them):

- `docs/agents/chef.md`, `docs/agents/orchestrator.md` §7 and `.claude/skills/pr-description/SKILL.md` (it runs the app with `PHOTOS_PATH=../../content/photos`): photos are dropped in `data/photos/`, not placed in `content/photos/`.
- ADR 0004 says "the import replaces the original (no copy is kept)": no longer true for photos dropped in `data/photos/`; `remove-adr-0004` removes it, the specs now say it.
