## 1. Fix the tests

- [x] 1.1 `e2e/support.ts`: `output()` returns the text without colour codes; remove the `FORCE_COLOR` deletion (design.md, "Decisions")
- [x] 1.2 `e2e/server.spec.ts`, last test: run the commands with Node's compile cache disabled

## 2. Verify

- [x] 2.1 `env -u NODE_DISABLE_COMPILE_CACHE CI=1 npm run test:e2e -- e2e/server.spec.ts` passes (both tests fail this way before the fix)
- [x] 2.2 Local checks pass (`docs/conventions.md`)
