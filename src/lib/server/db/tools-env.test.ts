import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { expect, it } from 'vitest';
import { tempDir } from './temp-dir.ts';

const module = pathToFileURL(resolve('src/lib/server/db/tools-env.ts')).href;
const print = `await import('${module}'); console.log(JSON.stringify(process.env))`;
const moved = [
	'XDG_CONFIG_HOME',
	'WRANGLER_LOG_PATH',
	'WRANGLER_REGISTRY_PATH',
	'WRANGLER_CACHE_DIR',
	'PLAYWRIGHT_BROWSERS_PATH',
	'TMPDIR'
];
const callers = Object.fromEntries(moved.map((name) => [name, `/elsewhere/${name}`]));

/** Runs node in `cwd`; `RECIPES_DEVICE` is set to `device`, or removed. */
function node(args: string[], device: string | undefined, home: string, cwd = '.') {
	const env: NodeJS.ProcessEnv = {
		...process.env,
		...callers,
		HOME: resolve(home),
		D1_STATE_PATH: resolve(home, 'd1'),
		RECIPES_DEVICE: device
	};
	if (device === undefined) delete env.RECIPES_DEVICE;
	return spawnSync('node', args, { cwd, env, encoding: 'utf8' });
}

/** The environment after loading the module in `cwd`. */
function loaded(device: string | undefined, home: string, cwd: string) {
	const { stdout, stderr } = node(['--input-type=module', '-e', print], device, home, cwd);
	expect(stderr).toBe('');
	const env = JSON.parse(stdout) as Record<string, string>;
	expect(env.WRANGLER_SEND_METRICS).toBe('false');
	expect(env.CLOUDFLARE_CF_FETCH_ENABLED).toBe('false');
	return env;
}

it('keeps the folders of the tools in .cache/ on a shared device', () => {
	const project = tempDir();
	const env = loaded('shared', tempDir(), project);
	for (const name of moved)
		expect(env[name].startsWith(resolve(project, '.cache') + '/'), name).toBe(true);
});

it('leaves the standard locations on a dedicated device, also with ~/.wrangler', () => {
	const [project, home] = [tempDir(), tempDir()];
	mkdirSync(join(home, '.wrangler'));
	const env = loaded(undefined, home, project);
	for (const name of moved) expect(env[name], name).toBe(callers[name]);
	expect(existsSync(join(project, '.cache'))).toBe(false);
});

it('stops on a broken settings file before writing anything', () => {
	const project = tempDir();
	mkdirSync(join(project, '.claude'));
	writeFileSync(join(project, '.claude/settings.local.json'), '{');
	const { status, stderr } = node(
		['--input-type=module', '-e', print],
		undefined,
		tempDir(),
		project
	);
	expect(status).not.toBe(0);
	expect(stderr).toContain(resolve(project, '.claude/settings.local.json'));
	expect(existsSync(join(project, '.cache'))).toBe(false);
});

it.each(['scripts/migrate.ts', 'scripts/import-content.ts', 'node_modules/.bin/vite build'])(
	'%s refuses to start on a shared device when the home folder has .wrangler/',
	(script) => {
		const home = tempDir();
		mkdirSync(join(home, '.wrangler'));
		const { status, stderr } = node(script.split(' '), 'shared', home);
		expect(status).not.toBe(0);
		expect(stderr).toContain(resolve(home, '.wrangler'));
		expect(stderr).toContain('would write there');
	},
	30_000
);

it.each(['shared', undefined])(
	'the wrapper passes arguments, exit code and environment on, with RECIPES_DEVICE=%s',
	(device) => {
		const project = tempDir();
		const child = `console.log(JSON.stringify([process.argv.slice(1), process.env])); process.exit(3)`;
		const { status, stdout } = node(
			[resolve('scripts/with-tools-env.ts'), 'node', '-e', child, '--', '--with-deps', 'a b'],
			device,
			tempDir(),
			project
		);
		expect(status).toBe(3);
		const [args, env] = JSON.parse(stdout) as [string[], Record<string, string>];
		expect(args).toEqual(['--with-deps', 'a b']);
		for (const name of ['PLAYWRIGHT_BROWSERS_PATH', 'TMPDIR'])
			if (device) expect(env[name].startsWith(resolve(project, '.cache') + '/')).toBe(true);
			else expect(env[name]).toBe(callers[name]);
	}
);
