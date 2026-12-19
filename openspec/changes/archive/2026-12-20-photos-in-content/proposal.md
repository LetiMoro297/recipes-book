## Why

Photos are the only data of the book without a backup: recipes and ingredients are in git, the database is rebuilt from them, but `data/photos/` is git-ignored and losing it loses the photos for good. Photos straight from a phone are also heavy (several MB) and carry metadata such as the GPS position. Moving them into git (a business decision, [ADR 0004](../../../docs/adr/0004-photos-in-git.md)) gives them history and backup; shrinking them automatically keeps the repository small and the metadata out of it.

## What Changes

- Photos live in `content/photos/recipes/` and `content/photos/ingredients/`, tracked by git, instead of the git-ignored `data/photos/`. The default of `PHOTOS_PATH` becomes `content/photos`. The 3 existing photos are moved there.
- `npm run content:import` shrinks every photo, replacing the original file (no copy is kept). For each photo: the EXIF orientation is applied, all metadata (EXIF with GPS, XMP, IPTC, ICC) is removed, the picture is scaled down, keeping its proportions, so that its **longest side is at most 1200 px** (never enlarged), and it is saved as **WebP at quality 80**, named `<id>.webp`.
- A photo already in that form (`.webp`, longest side at most 1200 px, no metadata, at most 400 KB) is left untouched, so importing again changes nothing.
- A photo still **over 400 KB** (400 000 bytes) after shrinking is an import error, as is a file that is not a readable image.
- The photo files are written only when the import finds no error at all: on any error nothing is created, replaced or deleted.
- The site serves the files of `content/photos/` directly: no second copy.
- New ADR 0004 records why photos move into git; it replaces only the photos point of ADR 0002, which stays Accepted.
- `README.md`, the three templates and their comments say the new place and the shrinking.

Out of scope:

- Backup of the database (rebuilt from the files) and any other backup.
- Input formats beyond `.jpg`, `.jpeg`, `.png`, `.webp` (HEIC and GIF stay import errors); animated images.
- Generating other sizes (thumbnails, `srcset`), cropping, and the photo layout on the pages (roadmap `photo-layout`).
- Process documents (`AGENTS.md`, `docs/agents/`, `.claude/`): `docs/agents/orchestrator.md` and `.claude/skills/pr-description/SKILL.md` still mention `data/photos/`; they change only in a process session.
- Removing the `PHOTOS_PATH` variable (kept, with its new default).

## Dependencies

None.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `content-files`: "Photos" (tracked in `content/photos/`, always `.webp` after the import) and "Configurable paths" (new `PHOTOS_PATH` default).
- `content-import`: new requirements "Photo shrinking", "Photo already shrunk", "Photo size limit", "Unreadable photo" and "Photo files change only without errors"; "Photo checks" and "All or nothing" get the new paths and the `.webp` result in their scenarios.
- `site-photos`: "Photo route" (new `PHOTOS_PATH` default; serves the tracked files).

## Impact

- Code: the content reader and the import (`src/lib/server/content/`), a new photo-shrinking module there, `src/lib/server/content/paths.ts`, the photo route keeps its code (new default only). `sharp` is already a dependency.
- Content: `content/photos/` (3 photos moved in), `content/templates/*.yaml` and the comments of `content/ingredients/*.yaml` that name `data/photos/`.
- Tests: fixtures that use empty files as photos need real images; new unit and e2e tests.
- Docs: `README.md`; ADR 0004 (new).
