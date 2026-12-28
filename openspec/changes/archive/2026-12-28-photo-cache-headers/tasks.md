## 1. Photo ETag

- [x] 1.1 Add the `ETag` to the photo route; extend `src/routes/foto/photo.test.ts`: same bytes give the same tag, other bytes another
- [x] 1.2 Extend the photo test of `tests/e2e/site.spec.ts`: 304 with empty body and headers (strong and `W/` form), 200 for a stale tag, visitor with a valid tag gets 303; run that file

## 2. Security headers

- [x] 2.1 Set `Referrer-Policy` and the fallback `frame-ancestors` policy in `src/hooks.server.ts`; in `src/hooks.server.test.ts` cover redirect, open route, signed-in answer, and an existing policy left untouched
- [x] 2.2 Add the `csp` option with the directives of `design.md` to `vite.config.ts`
- [x] 2.3 In `tests/e2e/access.spec.ts` check the headers of pages, unknown path, photo and redirect, the nonce on the inline script and its change between requests, and no `form-action`; run that file
- [x] 2.4 Add to `tests/e2e/browser/fixtures.ts` an automatic fixture that fails a test on any `securitypolicyviolation` (lint and types only: agents do not run browser tests)
- [x] 2.5 Check that a page of `npm run dev` carries the policy and that the existing `tests/e2e/dev.spec.ts` passes
- [x] 2.6 State in `docs/conventions.md` that pages load only the site's own resources and that the policy lives in `vite.config.ts`

## 3. Checks

- [x] 3.1 Run the local checks

## 4. Dev server worker

- [x] 4.1 Add `worker-src 'self' blob:` to the policy in `vite.config.ts` for the dev server only; check it in the policy test of `tests/e2e/dev.spec.ts` and run that file
- [x] 4.2 In `tests/e2e/access.spec.ts` check that the production policy has no `worker-src`; run that file
- [x] 4.3 Run the local checks
