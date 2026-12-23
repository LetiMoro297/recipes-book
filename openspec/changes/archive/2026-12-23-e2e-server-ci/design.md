## Context

Causes, checked in the installed packages:

- `picocolors` enables colours when `CI` is set, even on a pipe; Vite prints the URL's port in bold. `run()` in `e2e/support.ts` only removes `FORCE_COLOR`.
- `npm` (`lib/cli.js`) and `vite` (`bin/vite.js`) call `module.enableCompileCache()`, which writes to `<TMPDIR>/node-compile-cache`. Vite does it before `vite.config.ts` moves `TMPDIR` to `.cache/tmp`. Reproduced with both commands on an empty `TMPDIR`.

## Goals / Non-Goals

Goals: the two tests pass on CI and locally. Non-goals: see the proposal.

## Decisions

- **Strip colour codes from the captured output** (`stripVTControlCharacters` of `node:util`, in `output()` of `run()`), and drop the removal of `FORCE_COLOR`, which it makes useless. Setting `NO_COLOR` instead depends on each tool honouring it.
- **Disable the compile cache in that test's environment** (`NODE_DISABLE_COMPILE_CACHE=1`, next to `HOME` and `TMPDIR`). The cache is Node's, not a file of the Cloudflare tools, which is what `dev-environment` ("Nothing written outside") is about. Ignoring `node-compile-cache` in the assertion was rejected: the folders stay required to be empty.

## Risks / Trade-offs

- The test no longer sees Node's compile cache in `TMPDIR` → accepted: it is Node's standard behaviour, outside the requirement.
- Agents' shells set `NODE_DISABLE_COMPILE_CACHE=1`, so a plain local run proves nothing → verify with `env -u NODE_DISABLE_COMPILE_CACHE CI=1`.
