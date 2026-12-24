## Context

`+page.svelte` passes `backPending: navigating.type === 'popstate'` to `boxClick`. `navigating` describes only the latest navigation: after Back, a followed click makes it `link`. The next click then animates and `open()` supersedes it with `goto('/', { replace: true })`. A Back has already changed the address, so that replaces the entry gone back to (finding 1 of the archived `home-add-button` evaluation, accepted then as a limitation).

## Goals / Non-Goals

**Goals:** no history entry is rewritten by box clicks while a Back is pending.

**Non-Goals:** changing `open()`, `reset()` or the behaviour with no Back pending.

## Decisions

- **The address tells that a Back is pending**: a link navigation changes the address only when its page shows, a Back changes it at once. So on the home a path other than `/` means a Back is still pending, whatever navigation came after it. No state to keep or clear.
- **The `popstate` type check stays** as a second condition: it covers a Back to another history entry of `/`.
- **The condition is a pure function of `src/lib/home-box.ts`** (from the pending navigation's type and the current path), used by the home to fill `backPending`. The unit tests render on the server only, so a condition inside the click handler cannot be tested. `boxClick` is unchanged.
- Rejected: a flag set on `popstate` and cleared on navigation end. SvelteKit runs no `beforeNavigate` while a navigation is pending, and the flag duplicates what the address says.

## Risks / Trade-offs

- [The real history behaviour has no automated test] → manual steps; browser e2e tests come with `browser-e2e`.
