## ADDED Requirements

### Requirement: Server tests independent of the shell
The end-to-end tests of the server SHALL give the same result whether or not the shell that runs them sets `CI` or disables Node's compile cache.

#### Scenario: Coloured output
- **WHEN** `e2e/server.spec.ts` is run with `CI=1` on a machine with a network address
- **THEN** the test of `--host 0.0.0.0` passes: it finds `http://<address>:<port>` in the server's output

#### Scenario: Compile cache enabled
- **WHEN** `e2e/server.spec.ts` is run with `NODE_DISABLE_COMPILE_CACHE` unset
- **THEN** the test that requires the home and temporary folders to stay empty passes
