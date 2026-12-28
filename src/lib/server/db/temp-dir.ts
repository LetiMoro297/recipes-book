import { randomUUID } from 'node:crypto';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';

// The folder of this test run, inside `.cache/` (git-ignored). The first process of the run to load this module
// picks it (Vitest's global setup, Playwright's config), and the workers inherit it through the environment.
const run = (process.env.TEST_RUN_DIR ??= `.cache/test/${randomUUID()}`);

/** A fresh temporary directory inside the folder of the run. */
export function tempDir() {
	mkdirSync(run, { recursive: true });
	return mkdtempSync(`${run}/`);
}

/** Removes the folder of the run, after passed and failed tests: the global teardown of Vitest and Playwright. */
export const teardown = () => rmSync(run, { recursive: true, force: true });
