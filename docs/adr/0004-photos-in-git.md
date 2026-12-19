# 0004. Photos in git, shrunk at import

- **Status**: Accepted
- **Date**: 2026-12-19
- **Change**: photos-in-content

## Context

Recipes and ingredients are files in git, so they have history and a backup; the database is rebuilt from them. Photos were the only data without a backup: they sat in a git-ignored folder, and losing it meant losing them for good ([ADR 0002](0002-content-as-yaml-files-in-git.md)). Photos from a phone are also heavy and carry metadata such as the position where they were taken.

## Decision

- **Photos are committed in git**, in `content/photos/`, next to the files they illustrate: git is their backup and history. The database stays out of git: it is rebuilt from the files.
- **The import shrinks every photo and replaces the original** (no copy is kept): longest side at most 1200 px, WebP quality 80, no metadata (so no GPS), at most 400 KB (400 000 bytes). A photo that is still too heavy is refused. This keeps the repository small and no private data in it.

## Consequences

- Photos have history and backup like the rest of the content; the repository grows by at most 400 KB per photo.
- The original, full-size photo is not kept: the human keeps it elsewhere if they want it.
- Replaces the photos point of ADR 0002; the rest of ADR 0002 (YAML files in git, database rebuilt from them) stays in force.
