# 0004. Shared website on Cloudflare at zero cost

- **Status**: Accepted
- **Date**: 2026-12-22
- **Change**: d1-read

## Context

The owner wants to share the recipes book with friends and family: at most 10 users, usually one or two at once. It must cost nothing. The owner also uses this project to learn, so a more complex solution is welcome when it teaches something. Replaces [ADR 0001](0001-personal-self-hosted-single-user-pwa.md).

## Decision

- The site moves to Cloudflare Workers, on the free plan and with no payment card. A service that asks for a card, even with a free tier (such as R2), is not used.
- It is a website only for now: no native app.
- It becomes reachable from the internet only once it is closed behind accounts. Until then it runs on the owner's computer, with Cloudflare emulated.

## Consequences

- No computer of the owner has to stay on, and there is no recurring cost.
- The free plan's limits are design constraints: computing time and database queries per request, size of a stored value.
- Accounts, permissions and backups are now needed; each comes with its own change (see `docs/roadmap.md`).
- The project depends on one provider and on what it keeps free.
