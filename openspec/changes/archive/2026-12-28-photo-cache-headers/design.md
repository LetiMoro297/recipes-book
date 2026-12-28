## Context

`src/hooks.server.ts` already sets `Cache-Control` on every answer of the site's code. No page is prerendered. SvelteKit (3.5) adds an inline script to every page, can build the CSP with a nonce for it, and turns a 200 answer with a matching `ETag` into a 304 by itself (weak form included). It builds the 304 after the hook returns, from the hook's answer, copying only some headers (`Cache-Control` among them). Only a 200 becomes a 304, so the hook's access check still applies.

## Goals / Non-Goals

**Goals:** those of the proposal. **Non-Goals:** its out-of-scope list; saving database reads.

## Decisions

**ETag: a SHA-256 of the photo bytes (Web Crypto), quoted, computed at each request.** The route only sets the header; SvelteKit answers the 304. A stored hash or version column would need a migration and every writer to maintain it; the photo is still read from D1, the saving is the transfer.

**Page policy: SvelteKit's `csp` option in `vite.config.ts`, mode `auto`.** It alone knows the nonce of its inline script. A header written by hand in the hook would need `'unsafe-inline'` for scripts. On `npm run dev` SvelteKit itself adds `'unsafe-inline'` to the style directives, for the styles Vite injects: accepted, production is unaffected. Also only there, `vite.config.ts` adds `worker-src 'self' blob:`, never to a build (nor to what `vite preview` serves): when the dev server disconnects, Vite's client waits for it in a `SharedWorker` built from a `blob:` URL, then reloads the page. Without `worker-src` the policy falls back to `script-src`, which blocks it.

Directives: `default-src 'self'`; `script-src 'self'`; `style-src 'self'`; `style-src-attr 'unsafe-inline'`; `img-src 'self' blob:`; `object-src 'none'`; `base-uri 'none'`; `frame-ancestors 'none'`.
- `style-src-attr`: server-rendered `style:` attributes (photo ratio, index dividers, ingredient card) and SvelteKit's own would otherwise be blocked. Attributes cannot run code.
- `blob:` images: `wizard-limits` may show or decode a chosen photo through an object URL; it gives access to nothing remote.
- No `form-action`: Chromium applies it to redirects too, and the sign-in form is redirected to Google, which no automated test can follow to the end.

**Everything else in the hook.** It sets `Referrer-Policy` on every answer it returns, and `Content-Security-Policy: frame-ancestors 'none'` on those that have no policy yet (redirects, photos, other endpoints, static error pages). One rule, no check of content types. It must not replace SvelteKit's policy.
- When the hook returns a redirect to a data request (`__data.json`, a visitor), SvelteKit replaces it with a new JSON answer without the hook's headers: that answer must carry them too.
- Answers SvelteKit makes before the hook cannot get them: out of scope, they show no content of the site.
- A 304 does not get them either, though it starts from a hook answer that has them: out of scope, no code change. It carries no content, and the browser keeps the headers of its stored answer for those the 304 omits (RFC 9111). Accepted cost: a later policy change reaches a cached photo only when its bytes change or the cache is cleared.

**`same-origin`, not `no-referrer`:** with `no-referrer` browsers send `Origin: null` on form posts, which SvelteKit's CSRF check refuses.

**Violations are caught by the browser tests:** an automatic fixture collects `securitypolicyviolation` events and fails the test, as `noGoogle` does for Google requests.

## Risks / Trade-offs

- [A resource blocked only in a browser] → agents cannot run browser tests: CI does, before `develop` reaches `master`; the staging run does too.
- [A future external resource is silently blocked] → noted in `docs/conventions.md`.
- [Vite inlines a small imported image as a `data:` URL, not allowed] → none is that small today; the violation fixture catches it.
