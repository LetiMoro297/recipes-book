import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test } from '@playwright/test';
import { parse } from 'yaml';
import { tempDir } from '../../src/lib/server/db/temp-dir.ts';

// The build is the one of the shared server (`npm run build`, in `playwright.config.ts`).
test('the build can be published: the deploy check passes with no Cloudflare login or token', () => {
	const workflow = parse(readFileSync('.github/workflows/deploy.yml', 'utf8'));
	const check = workflow.jobs.deploy.steps.find(
		(step: { name?: string }) => step.name === 'Check that the build can be published'
	);
	// An empty home holds no login, and keeps `cf` inside the repository.
	const home = resolve(tempDir());
	mkdirSync('.cache/tmp', { recursive: true });
	const result = spawnSync('bash', ['-e', '-c', check.run], {
		env: {
			PATH: process.env.PATH,
			HOME: home,
			XDG_CONFIG_HOME: home,
			TMPDIR: resolve('.cache/tmp'),
			...workflow.env
		},
		encoding: 'utf8',
		timeout: 60_000
	});
	const output = result.stdout + result.stderr;
	expect(result.status, output).toBe(0);
	expect(output).toContain('--dry-run: exiting now');
});
