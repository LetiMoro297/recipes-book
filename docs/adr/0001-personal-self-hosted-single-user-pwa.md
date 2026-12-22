# 0001. Personal, self-hosted, single-user PWA

- **Status**: Superseded by 0004
- **Date**: 2026-12-06
- **Change**: bootstrap-project

## Context

The recipes book is a personal tool of its owner, who wants to use it on the computer and, later, on the iPhone home screen. The main reason behind both decisions below is **avoiding costs**. Sharing it with friends is only an idea for later (see `docs/roadmap.md`).

## Decision

- The app runs on the owner's own PC, self-hosted, as a Node server. No cloud hosting, because paid cloud hosting is a recurring cost.
- Single user and no login: the app has no accounts and no authentication.
- It is a PWA (installable web app), not a native app: the desktop browser first, the iPhone home screen later (needs HTTPS). A native iPhone app needs a paid yearly Apple developer account and App Store distribution; a PWA installs from the browser for free.

## Consequences

- No account, session or permission model to build or maintain; the data is a local file.
- Without authentication, the server listens on the local machine only by default; exposing it on a network (for example for friends through a private network) is a new decision with its own security review.
- The iPhone use case needs HTTPS and a reachable server: out of scope until a later change decides how.
- Native app features are not available; the PWA covers the need.
