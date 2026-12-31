import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, readdirSync, symlinkSync } from 'node:fs';
import { createServer } from 'node:net';
import { networkInterfaces } from 'node:os';
import { dirname, resolve } from 'node:path';
import { expect, test } from '@playwright/test';
import {
	content,
	freePort,
	query,
	reachable,
	signIn,
	start,
	startDev,
	tempDir,
	waitUntilReachable
} from './support.ts';

const lanAddress = Object.values(networkInterfaces())
	.flat()
	.find((i) => i?.family === 'IPv4' && !i.internal)?.address;
const newState = () => `${tempDir()}/new/d1`;
const get = (port: number, path: string, Cookie = '') =>
	fetch(`http://localhost:${port}${path}`, { headers: { Cookie } });

/** A server on `localhost`, as `npm run dev` and `vite preview` listen by default. */
const taken = async () => {
	const server = createServer();
	const port = await new Promise<number>((done) =>
		server.listen(0, 'localhost', () => done((server.address() as { port: number }).port))
	);
	return { port, close: () => server.close() };
};

const valid = () => content({ pasta: 'Pasta' }, { aglio: 'Aglio' });
const invalid = () => content({ pasta: { title: 'Pasta', course: 'primi' } }, { aglio: 'Aglio' });

test.describe('server', () => {
	test('npm run dev serves a new database, on loopback only, at http://localhost:3000', async () => {
		test.skip(await reachable('localhost', 3000), 'port 3000 is taken');
		const { stop } = startDev([], { D1_STATE_PATH: newState() });
		try {
			await waitUntilReachable('localhost', 3000);
			expect((await get(3000, '/accesso')).status).toBe(200);
			if (lanAddress) expect(await reachable(lanAddress, 3000)).toBe(false);
		} finally {
			stop();
		}
	});

	test('the production build serves a new database', async () => {
		const port = await freePort();
		const state = newState();
		// As without a `.env`: empty values win over it.
		const unset = { GOOGLE_CLIENT_ID: '', GOOGLE_CLIENT_SECRET: '', OWNER_EMAIL: '' };
		const { stop } = start(port, { D1_STATE_PATH: state, ...unset });
		try {
			await waitUntilReachable('127.0.0.1', port);
			const page = await get(port, '/accesso');
			expect(page.status).toBe(200);
			expect(await page.text()).toMatch(/<title>[^<]*Ricettario collaborativo/);
			const cookie = await signIn(state);
			expect((await get(port, '/schedario', cookie)).status).toBe(200);
			expect((await get(port, '/nope', cookie)).status).toBe(404);
			if (lanAddress) expect(await reachable(lanAddress, port)).toBe(false);
		} finally {
			stop();
		}
	});

	test('--host 0.0.0.0 makes the server listen on all interfaces', async () => {
		test.skip(!lanAddress, 'no network address');
		// Checked from the start-up report: no inbound connection from the network is made.
		const port = await freePort();
		const { stop, output } = startDev(['--host', '0.0.0.0', '--port', String(port)], {
			D1_STATE_PATH: newState()
		});
		try {
			await expect.poll(output, { timeout: 30_000 }).toContain(`http://${lanAddress}:${port}`);
		} finally {
			stop();
		}
	});

	test('a port already in use stops the start', async () => {
		const busy = await taken();
		try {
			const { exited, output } = startDev(['--port', String(busy.port)], {
				D1_STATE_PATH: newState()
			});
			expect(await exited).not.toBe(0);
			expect(output()).toContain(`Port ${busy.port} is already in use`);
		} finally {
			busy.close();
		}
	});

	test('a failing migration stops the start', async () => {
		const port = await freePort();
		const state = newState();
		await query(state, 'create table recipe (id text)');
		const { exited } = startDev(['--port', String(port)], { D1_STATE_PATH: state });
		expect(await exited).not.toBe(0);
		expect(await reachable('localhost', port)).toBe(false);
	});
});

test.describe('content import at start', () => {
	test('valid content is on the site, and stays there when the files break', async () => {
		const state = newState();
		for (const contentPath of [valid(), invalid()]) {
			const port = await freePort();
			const { stop, exited, output } = startDev(['--port', String(port)], {
				D1_STATE_PATH: state,
				CONTENT_PATH: contentPath,
				PHOTOS_PATH: tempDir()
			});
			try {
				await waitUntilReachable('localhost', port);
				const cookie = await signIn(state);
				expect(await (await get(port, '/schedario', cookie)).text()).toContain('/schedario#pasta"');
				expect(output()).not.toContain('unknown id');
			} finally {
				stop();
			}
			await exited;
		}
	});

	for (const [name, contentPath, error] of [
		['invalid', invalid, "course has unknown id 'primi'"],
		['missing', () => `${tempDir()}/nope`, 'content folder not found']
	] as const)
		test(`${name} content is reported, and the server answers with no recipe`, async () => {
			const port = await freePort();
			const state = newState();
			const { stop, output } = startDev(['--port', String(port)], {
				D1_STATE_PATH: state,
				CONTENT_PATH: contentPath(),
				PHOTOS_PATH: tempDir()
			});
			try {
				await waitUntilReachable('localhost', port);
				expect(output()).toContain(error);
				const cards = await get(port, '/schedario', await signIn(state));
				expect(cards.status).toBe(200);
				expect(await cards.text()).not.toContain('/schedario#pasta"');
				expect(await query(state, 'select id from ingredient')).toEqual([]);
			} finally {
				stop();
			}
		});
});

test('build, data:update and vite preview write nothing in the home and temporary folders', async () => {
	test.setTimeout(120_000);
	// In a copy of the project: a build here would replace the one the other tests are using.
	const copy = resolve(tempDir());
	const files = execFileSync('git', ['ls-files', '-co', '--exclude-standard', '-z'], {
		encoding: 'utf8'
	});
	for (const file of files
		.split('\0')
		.filter((f) => /^(content|drizzle|src|scripts|static)\/|^[^/]+$/.test(f))) {
		mkdirSync(dirname(`${copy}/${file}`), { recursive: true });
		cpSync(file, `${copy}/${file}`);
	}
	symlinkSync(resolve('node_modules'), `${copy}/node_modules`);
	const [home, tmp] = [resolve(tempDir()), resolve(tempDir())];
	// Node's compile cache, which npm and Vite enable, is not a file of the Cloudflare tools.
	const env = {
		HOME: home,
		TMPDIR: tmp,
		NODE_DISABLE_COMPILE_CACHE: '1',
		RECIPES_DEVICE: 'shared'
	};
	for (const script of ['build', 'data:update']) {
		const run = spawnSync('npm', ['run', script], {
			cwd: copy,
			env: { ...process.env, ...env },
			encoding: 'utf8'
		});
		expect(run.status, run.stderr).toBe(0);
	}
	const port = await freePort();
	const { stop, exited } = start(port, env, copy);
	try {
		await waitUntilReachable('127.0.0.1', port);
		const cookie = await signIn(`${copy}/data/d1`);
		expect((await get(port, '/schedario', cookie)).status).toBe(200);
	} finally {
		stop();
	}
	await exited;
	expect(readdirSync(home)).toEqual([]);
	expect(readdirSync(tmp)).toEqual([]);
	expect(readdirSync(`${copy}/.cache`)).toContain('cloudflare');
});
