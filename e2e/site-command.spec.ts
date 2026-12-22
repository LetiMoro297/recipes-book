import { spawn, spawnSync } from 'node:child_process';
import { chmodSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { resolve } from 'node:path';
import { expect, test } from '@playwright/test';
import {
	content,
	freePort,
	reachable,
	signIn,
	start,
	tempDir,
	waitUntilReachable
} from './support.ts';

const dev = async (env: Record<string, string>) => {
	const port = await freePort();
	const args = ['run', 'dev', '--', '--port', String(port), '--strictPort', '--bypass-lock'];
	const run = start(env, args);
	await waitUntilReachable('localhost', port);
	const headers = { Cookie: await signIn(env.D1_STATE_PATH) };
	return { ...run, get: (path: string) => fetch(`http://localhost:${port}${path}`, { headers }) };
};

test.describe('npm run dev', () => {
	test('serves a new database with the recipes, and the photos of the repository', async () => {
		const { stop, get } = await dev({ D1_STATE_PATH: `${tempDir()}/new/d1` });
		try {
			const cards = await get('/schedario');
			expect(cards.status).toBe(200);
			expect(await cards.text()).toContain('/schedario#pasta-aglio-olio"');
			const photo = await get('/foto/ricette/pasta-aglio-olio');
			expect(photo.status).toBe(200);
			const bytes = readFileSync('content/photos/recipes/pasta-aglio-olio.webp');
			expect(Buffer.from(await photo.arrayBuffer()).equals(bytes)).toBe(true);
		} finally {
			stop();
		}
	});

	test('invalid content is reported and the dev server answers', async () => {
		const { stop, get, output } = await dev({
			D1_STATE_PATH: `${tempDir()}/d1`,
			CONTENT_PATH: content({ pasta: { title: 'Pasta', course: 'primi' } }, { aglio: 'Aglio' }),
			PHOTOS_PATH: tempDir()
		});
		try {
			expect(output()).toContain("course has unknown id 'primi'");
			expect((await get('/')).status).toBe(200);
		} finally {
			stop();
		}
	});
});

test('the commands, the production build and the dev server share the database', async () => {
	const env = { D1_STATE_PATH: `${tempDir()}/d1`, PHOTOS_PATH: tempDir() };
	const update = spawnSync('npm', ['run', 'data:update'], {
		env: { ...process.env, ...env, CONTENT_PATH: content({ pasta: 'Pasta' }, { aglio: 'Aglio' }) }
	});
	expect(update.status).toBe(0);
	// Both start without content files: what they show can only come from the database.
	const later = { ...env, CONTENT_PATH: `${tempDir()}/nope` };
	const port = await freePort();
	const production = start({ ...later, PORT: String(port) });
	try {
		await waitUntilReachable('127.0.0.1', port);
		const headers = { Cookie: await signIn(env.D1_STATE_PATH) };
		const html = await (await fetch(`http://127.0.0.1:${port}/schedario`, { headers })).text();
		expect(html).toContain('/schedario#pasta"');
	} finally {
		production.stop();
	}
	await production.exited;
	const { stop, get } = await dev(later);
	try {
		expect(await (await get('/schedario')).text()).toContain('/schedario#pasta"');
	} finally {
		stop();
	}
});

test.describe('site command', () => {
	/** Runs `node scripts/site.ts` against the existing build, with a fake `open` first on `PATH`. */
	async function site(args: string[], env: Record<string, string> = {}, port?: number) {
		const dir = tempDir();
		const log = resolve(dir, 'open.log');
		const fake = resolve(dir, 'open');
		writeFileSync(
			fake,
			[
				'#!/bin/sh',
				`echo "$*" >> '${log}'`,
				`echo "$(curl -sL -o /dev/null -w '%{http_code}' "http://127.0.0.1:$PORT/")" >> '${log}.status'`,
				`[ "$1" = "-a" ] && [ -n "$OPEN_FAILS" ] && exit 1`,
				'exit 0'
			].join('\n')
		);
		chmodSync(fake, 0o755);
		port ??= await freePort();
		const statePath = `${dir}/d1`;
		spawnSync('node', ['scripts/migrate.ts'], {
			env: { ...process.env, D1_STATE_PATH: statePath }
		});
		const child = spawn('node', ['scripts/site.ts', ...args], {
			env: {
				...process.env,
				D1_STATE_PATH: statePath,
				PATH: `${dir}:${process.env.PATH}`,
				PORT: String(port),
				...env
			},
			stdio: ['ignore', 'pipe', 'pipe']
		});
		let output = '';
		for (const stream of [child.stdout, child.stderr])
			stream.on('data', (chunk) => (output += chunk));
		const exited = new Promise<number | null>((done) => child.on('exit', done));
		const calls = () => (existsSync(log) ? readFileSync(log, 'utf8').trim().split('\n') : []);
		return {
			child,
			exited,
			port,
			calls,
			statuses: () =>
				existsSync(`${log}.status`) ? readFileSync(`${log}.status`, 'utf8').trim().split('\n') : [],
			output: () => output,
			opened: (n = 1) =>
				expect.poll(() => calls().length, { timeout: 30_000 }).toBeGreaterThanOrEqual(n),
			stop: async () => {
				child.kill('SIGINT');
				await exited;
			}
		};
	}

	test('opens Chrome by default', async () => {
		const run = await site([]);
		try {
			await run.opened();
			expect(run.calls()).toEqual([`-a Google Chrome http://localhost:${run.port}`]);
			expect(run.output()).not.toContain('Warning');
		} finally {
			await run.stop();
		}
	});

	test('opens the named browser', async () => {
		const run = await site(['Firefox']);
		try {
			await run.opened();
			expect(run.calls()).toEqual([`-a Firefox http://localhost:${run.port}`]);
		} finally {
			await run.stop();
		}
	});

	test('an unknown browser warns and opens the default one', async () => {
		const run = await site(['netscape']);
		try {
			await run.opened();
			expect(run.calls()).toEqual([`http://localhost:${run.port}`]);
			expect(run.output()).toMatch(/Warning:.*netscape.*chrome, firefox, safari, edge, brave/);
		} finally {
			await run.stop();
		}
	});

	test('a browser that is not installed falls back to the default one', async () => {
		const run = await site([], { OPEN_FAILS: '1' });
		try {
			await run.opened(2);
			expect(run.calls()).toEqual([
				`-a Google Chrome http://localhost:${run.port}`,
				`http://localhost:${run.port}`
			]);
			expect(run.output()).toMatch(/Warning:.*Google Chrome/);
			expect(await reachable('127.0.0.1', run.port)).toBe(true);
		} finally {
			await run.stop();
		}
	});

	test('opens only once the server answers', async () => {
		const run = await site([]);
		try {
			await run.opened();
			await expect.poll(run.statuses).toEqual(['200']);
		} finally {
			await run.stop();
		}
	});

	test('the address follows HOST', async () => {
		const run = await site([], { HOST: '127.0.0.1' });
		try {
			await run.opened();
			expect(run.calls()).toEqual([`-a Google Chrome http://127.0.0.1:${run.port}`]);
		} finally {
			await run.stop();
		}
	});

	test('a port already in use stops the command', async () => {
		const busy = createServer();
		const port = await new Promise<number>((done) =>
			busy.listen(0, '127.0.0.1', () => done((busy.address() as { port: number }).port))
		);
		const run = await site([], {}, port);
		try {
			expect(await run.exited).not.toBe(0);
			expect(run.output()).toContain(String(port));
			expect(run.calls()).toEqual([]);
		} finally {
			busy.close();
		}
	});

	test('SIGINT stops the server and the command', async () => {
		const run = await site([]);
		await run.opened();
		await waitUntilReachable('127.0.0.1', run.port);
		await run.stop();
		expect(await reachable('127.0.0.1', run.port)).toBe(false);
	});
});
