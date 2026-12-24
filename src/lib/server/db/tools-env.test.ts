import { spawnSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { expect, it } from 'vitest';
import { tempDir } from './temp-dir.ts';

const load = (home: string, script: string) =>
	spawnSync('node', script.split(' '), {
		encoding: 'utf8',
		env: { ...process.env, HOME: resolve(home), D1_STATE_PATH: join(home, 'd1') }
	});

it('puts the folders of the tools in .cache/, with telemetry and the metadata download off', () => {
	const print = `await import('./src/lib/server/db/tools-env.ts'); console.log(JSON.stringify(process.env))`;
	const { stdout, stderr } = spawnSync('node', ['--input-type=module', '-e', print], {
		encoding: 'utf8',
		env: { ...process.env, HOME: resolve(tempDir()), TMPDIR: '/elsewhere' }
	});
	expect(stderr).toBe('');
	const env = JSON.parse(stdout) as Record<string, string>;
	for (const name of [
		'XDG_CONFIG_HOME',
		'WRANGLER_LOG_PATH',
		'WRANGLER_REGISTRY_PATH',
		'WRANGLER_CACHE_DIR',
		'TMPDIR'
	])
		expect(env[name].startsWith(resolve('.cache') + '/'), name).toBe(true);
	expect(env.WRANGLER_SEND_METRICS).toBe('false');
	expect(env.CLOUDFLARE_CF_FETCH_ENABLED).toBe('false');
});

it.each(['scripts/migrate.ts', 'scripts/import-content.ts', 'node_modules/.bin/vite build'])(
	'%s refuses to start when the home folder has .wrangler/',
	(script) => {
		const home = tempDir();
		mkdirSync(join(home, '.wrangler'));
		const { status, stderr } = load(home, script);
		expect(status).not.toBe(0);
		expect(stderr).toContain(resolve(home, '.wrangler'));
		expect(stderr).toContain('would write there');
	},
	30_000
);
