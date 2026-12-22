# 0006. Access by invitation, with Google accounts

- **Status**: Accepted
- **Date**: 2026-12-22
- **Change**: google-login

## Context

The site goes online for friends and family, at most 10 people, and must stay closed to everyone else ([ADR 0004](0004-shared-website-on-cloudflare-at-zero-cost.md)). It must cost nothing. Everyone who will be invited has a Google account.

## Decision

- The whole site is closed, recipes and photos included: there is no public page besides the sign-in.
- People sign in only with their Google account. The site keeps no passwords and asks Google only for name, email and profile.
- Nobody can register alone. The owner sends a link that works for one person, for 7 days, and can be revoked.
- The link is not tied to an email address: the owner does not have to know which Google account a guest uses.
- There is one owner, set in the site's configuration and not from the site.

## Consequences

- No password to protect, reset or email, and no cost.
- Who has no Google account cannot enter.
- Whoever receives a forwarded link first can use it: the owner must send each link to the right person and block whoever should not be there.
- A recipe cannot be shared with a plain link to someone who is not invited.
- The site stores the name and email of its users.
