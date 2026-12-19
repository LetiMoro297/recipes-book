## Context

The import (`src/lib/server/content/`) reads the content and photo folders (`read.ts`), validates (`validate.ts`) and writes the database in one transaction (`import.ts`). The photo route (`src/lib/server/photos.ts`) serves the file named by the `photo` column from `PHOTOS_PATH`. `sharp` is already a runtime dependency (used by the icon and home-box scripts).

## Decisions

**Numbers (final, decided by the human).** Longest side at most 1200 px, WebP quality 80, size limit 400 KB. The limit is **400 000 bytes** (the human decided: 400 KB = 400 000, not 409 600): a file of exactly 400 000 bytes passes, 400 001 fails. 1200 px keeps the photo sharp at 2× on a 600 px-wide display (roadmap `photo-layout`).

**One new module, `shrink-photos.ts`, next to `read.ts`.** It takes the photo files found by the reader and returns, for each, the planned result (new bytes and name, or "unchanged") and its errors; it does not touch the disk. A thin step writes the files. Keeping decode/encode apart from disk makes the unit tests use buffers and lets the import decide whether to write.

**Order inside the import.** (1) read and validate as today; (2) shrink in memory, collecting its errors with the rest; (3) only when there is no error at all, write the new `<id>.webp` files, then delete the originals, then write the database. The order "write new, delete old, then database" is chosen so that a failure leaves a state the next import accepts: files already `.webp` are "already shrunk", and the old and new file of an id are never both present after a completed step (otherwise the next import would report two photos for one id). The database transaction is unchanged. A server running during an import may answer 404 for a photo for a moment (name in the database not yet updated); accepted for a single-user site.

**Pipeline for one photo.** Decode with `sharp`; apply the orientation (`rotate()` with no argument); fit inside a 1200×1200 box without enlargement; encode `webp({ quality: 80 })`. `sharp` drops all metadata unless asked to keep it, which gives the "all metadata removed" rule, including the ICC profile (pixels are converted to sRGB, not just stripped). Transparency of PNGs is kept by WebP. Animated images are out of scope (first frame).

**Already shrunk.** A photo is left untouched only when all hold: extension exactly `.webp` and content really WebP (decoder format, not the name), longest side at most 1200, no EXIF/XMP/IPTC/ICC data and no orientation, size at most 400 000 bytes. Everything else is re-encoded, so a WebP re-encoded once never degrades again, and a heavy conforming WebP is re-encoded once at quality 80 before failing the size check. The check on metadata uses `sharp(...).metadata()` (the `exif`, `xmp`, `iptc`, `icc` buffers and `orientation`).

**Case-insensitive file systems.** `a.JPG` → `a.webp` and `c.WEBP` → `c.webp` are different names only in the letters' case on macOS: write the new file to a temporary name in the same folder, delete the original, then rename (never rename over the original first).

**Reader.** `readContent` already lists photos; it keeps reporting the structural errors of "Photo checks" first. The shrink step runs on photos that passed them. The snapshot's photo names for the database become the final `<id>.webp` names.

**`PHOTOS_PATH` stays**, with default `content/photos` (`paths.ts`). The photo route and `defaultPhotosPath()` need only the new default; the route code does not change. Removing the variable would also mean rewriting every e2e fixture and is out of scope.

**Git.** `data/` stays ignored (database), `content/photos/` is not ignored. No `.gitattributes` is needed (git detects binary files). Expected size: 3 photos at 400 KB at most each. The 3 existing photos are copied by the Orchestrator into this worktree's `content/photos/` (untracked) before the Generator starts (task 4.1); the import converts them.

**Test images.** Unit and e2e tests generate their images with `sharp` (`create`, `.jpeg()`, `.withExif()`, `.withMetadata()`, noise for the heavy photo), never empty files: existing fixtures that write `''` as a photo must switch to a real image, or be an intended "unreadable" case.

## New runtime dependencies

None (`sharp` is already one).

## Risks

- Re-encoding a photo loses quality once; the human accepted it, and "already shrunk" stops further loss.
- A noisy photo can exceed 400 KB even at 1200 px and quality 80: the import fails and the human must pick another photo or crop it; no automatic lowering of the quality (the number is fixed).
