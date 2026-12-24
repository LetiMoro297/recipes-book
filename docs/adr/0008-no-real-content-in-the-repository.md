# 0008. No real content in the repository

- **Status**: Accepted
- **Date**: 2026-12-24
- **Change**: synthetic-content

## Context

Friends and family read and add recipes from the site, so the database holds the content. The site is published and the content is backed up: the files in git that first loaded it are an out-of-date copy. Replaces [ADR 0005](0005-database-as-single-source-of-truth.md).

## Decision

- The online database (Cloudflare D1) is the only source of truth for recipes, ingredients and lists.
- The repository holds no real content. Development and tests use invented data.
- A new online database starts empty: the owner accepts that it has no courses, units, categories or tools.
- Backups are one way, from the database to files, never back.

## Consequences

- Everyone sees a new recipe at once.
- History and undo of the content are the database's own recovery (7 days on the free plan) and the backup.
- Setting up a new online database needs its lists to be filled by hand before anything can be added.
- The real content removed from the files stays in the history of the repository.
