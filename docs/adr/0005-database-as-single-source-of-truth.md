# 0005. Database as the single source of truth

- **Status**: Superseded by 0008
- **Date**: 2026-12-22
- **Change**: d1-read

## Context

Friends and family will read and add recipes from the site, with no computer of the owner involved. Files in git can only be changed on that computer. Replaces [ADR 0002](0002-content-as-yaml-files-in-git.md).

## Decision

- The online database (Cloudflare D1) is the only source of truth for recipes and ingredients. The YAML files are loaded into it once and then no longer count.
- Until the site can add recipes to the database, nobody adds any: the owner accepts the pause, so no temporary way of adding is built.
- Backups are one way, from the database to files, never back.

## Consequences

- Everyone sees a new recipe at once, with no import and no commit.
- Git no longer gives history and undo of the content: the database's own recovery (7 days on the free plan) and the YAML backup take that role.
- Editing a YAML file changes nothing on the site.
