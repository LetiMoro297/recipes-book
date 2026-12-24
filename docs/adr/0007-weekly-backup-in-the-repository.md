# 0007. Weekly backup in the repository

- **Status**: Accepted
- **Date**: 2026-12-23
- **Change**: yaml-backup

## Context

The database is the only source of truth and its own recovery covers 7 days. The backup must cost nothing and need no other service.

## Decision

- Once a week, and by hand when wanted, the content is exported to the `backup` branch of this repository.
- The owner accepts that the repository becomes public later, with the backup branch and the authors' first names in it.
- Emails and everything else about accounts are never exported.

## Consequences

- If the database is lost and its recovery does not help, up to a week of additions is lost.
- What is written in a recipe will be readable by anyone once the repository is public, and stays in the branch history.
- Users and invites are not backed up.
