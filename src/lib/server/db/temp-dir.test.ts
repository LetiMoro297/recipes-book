import { spawnSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { expect, it } from 'vitest';
import globalTeardown from '../../../../tests/e2e/global-teardown.ts';
import { teardown, tempDir } from './temp-dir.ts';

it('removes the folder of its own run and nothing else in .cache/test/', () => {
	// A child process with its own working folder: its `.cache/test/` is not the one of this run.
	const cwd = tempDir();
	const tests = `${cwd}/.cache/test`;
	mkdirSync(`${tests}/other-run`, { recursive: true });
	writeFileSync(`${tests}/other-run/keep`, '');
	const module = pathToFileURL(resolve('src/lib/server/db/temp-dir.ts')).href;
	const script = `
		import { readdirSync, writeFileSync } from 'node:fs';
		const { tempDir, teardown } = await import('${module}');
		writeFileSync(tempDir() + '/file', '');
		console.log(readdirSync('.cache/test').length);
		teardown();`;
	const child = spawnSync(process.execPath, ['--input-type=module', '-e', script], {
		cwd,
		env: { ...process.env, TEST_RUN_DIR: undefined },
		encoding: 'utf8'
	});
	expect(child.status, child.stderr).toBe(0);
	expect(child.stdout.trim()).toBe('2');
	expect(readdirSync(tests)).toEqual(['other-run']);
	expect(readdirSync(`${tests}/other-run`)).toEqual(['keep']);
});

// The runners call it after passed and failed tests.
it('is the global teardown of Vitest and of Playwright', () => {
	expect(readFileSync('vite.config.ts', 'utf8')).toContain(
		"globalSetup: './src/lib/server/db/temp-dir.ts'"
	);
	expect(readFileSync('playwright.config.ts', 'utf8')).toContain(
		"globalTeardown: './tests/e2e/global-teardown.ts'"
	);
	expect(globalTeardown).toBe(teardown);
});
