## Why

Photos must be revalidated at every use but carry no validator, so the browser downloads each one again in full. Pages carry no headers limiting what they may load, who may frame them and what address they pass on (invite links hold a token).

## What Changes

- Photo answers carry an `ETag` of their bytes; a request naming the current one gets 304 without the photo.
- Every page carries a `Content-Security-Policy` allowing only the site's own resources.
- Nobody may frame the site (`frame-ancestors 'none'`).
- Every answer that goes through the site's hook, 304s excepted, carries `Referrer-Policy: same-origin`.

Out of scope:
- Other headers (HSTS, `Permissions-Policy`, `X-Frame-Options`, `nosniff` beyond photos), a `form-action` directive, CSP reports.
- Static files (icons, scripts, styles, manifest), served without the site's code.
- `error.html`, shown when the site's code itself fails: it gets these headers only when it goes through that code normally.
- These headers on the answers SvelteKit makes before the site's hook: trailing-slash 308, cross-site form 403, reserved query parameter 400.
- These headers on 304 answers: they carry no content, and the browser keeps those of the stored answer.
- Longer caching of photos, smaller photos, any database change.

## Capabilities

### New Capabilities
- `security-headers`: the headers that restrict what pages load, who frames them and what referrer they send.

### Modified Capabilities
- `site-photos`: a photo answer is revalidated with an `ETag`.

## Impact

- Dependencies on other changes: `tests-docs-cleanup` (already integrated). No new packages.
- `vite.config.ts`, `src/hooks.server.ts`, `src/routes/foto/[section=section]/[id]/+server.ts`, their tests, the browser test fixtures, `docs/conventions.md`.
- `wizard-limits` runs in parallel and compresses photos in the browser: the policy allows `blob:` images for it.
