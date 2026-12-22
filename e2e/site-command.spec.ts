import Database from 'better-sqlite3';
import { spawn, spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { resolve } from 'node:path';
import { expect, test } from '@playwright/test';
import sharp from 'sharp';
import {
	content,
	freePort,
	picture,
	reachable,
	serve,
	start,
	tempDir,
	waitUntilReachable
} from './support.ts';

const valid = () =>
	content({ pasta: { title: 'Pasta', ingredients: ['aglio'] } }, { aglio: 'Aglio' });
const invalid = () =>
	content(
		{ pasta: { title: 'Pasta', course: 'primi', ingredients: ['aglio'] } },
		{ aglio: 'Aglio' }
	);

const recipes = (databasePath: string) => {
	const db = new Database(databasePath, { readonly: true });
	try {
		return db.prepare('select id from recipe').all();
	} finally {
		db.close();
	}
};

const dataUpdate = (env: Record<string, string>) => {
	const run = spawnSync('npm', ['run', 'data:update'], {
		env: { ...process.env, PHOTOS_PATH: tempDir(), PHOTOS_INBOX_PATH: tempDir(), ...env },
		encoding: 'utf8'
	});
	return { status: run.status, output: run.stdout + run.stderr };
};

test.describe('data update', () => {
	test('valid content is imported', () => {
		const databasePath = `${tempDir()}/app.db`;
		const run = dataUpdate({ DATABASE_PATH: databasePath, CONTENT_PATH: valid() });
		expect(run.status).toBe(0);
		expect(recipes(databasePath)).toEqual([{ id: 'pasta' }]);
	});

	test('invalid content is reported and the previous data is kept', () => {
		const databasePath = `${tempDir()}/app.db`;
		dataUpdate({ DATABASE_PATH: databasePath, CONTENT_PATH: valid() });
		const run = dataUpdate({ DATABASE_PATH: databasePath, CONTENT_PATH: invalid() });
		expect(run.status).toBe(0);
		expect(run.output).toContain("course has unknown id 'primi'");
		expect(run.output).toContain('previous data');
		expect(recipes(databasePath)).toEqual([{ id: 'pasta' }]);
	});

	test('a failing migration stops before the import', () => {
		const databasePath = `${tempDir()}/broken.db`;
		writeFileSync(
			databasePath,
			'this is not a SQLite database, at all, not even close to one'.repeat(5)
		);
		const run = dataUpdate({ DATABASE_PATH: databasePath, CONTENT_PATH: valid() });
		expect(run.status).not.toBe(0);
		expect(run.output).not.toContain('Content imported');
	});
});

test.describe('photo inbox', () => {
	test('a photo of the inbox becomes a WebP in the photos folder, and the original is kept', async () => {
		const inbox = tempDir();
		mkdirSync(`${inbox}/recipes`);
		const original = await picture('jpeg', 4000, 3000);
		writeFileSync(`${inbox}/recipes/pasta.jpg`, original);
		const photos = tempDir();
		const run = dataUpdate({
			DATABASE_PATH: `${tempDir()}/app.db`,
			CONTENT_PATH: valid(),
			PHOTOS_PATH: photos,
			PHOTOS_INBOX_PATH: inbox
		});
		expect(run.status).toBe(0);
		const webp = await sharp(`${photos}/recipes/pasta.webp`).metadata();
		expect([webp.format, webp.width, webp.height]).toEqual(['webp', 1200, 900]);
		expect(readFileSync(`${inbox}/recipes/pasta.jpg`)).toEqual(original);
	});

	test('an error in the inbox is printed with its file, and the import exits with 1', () => {
		const inbox = tempDir();
		mkdirSync(`${inbox}/recipes`);
		writeFileSync(`${inbox}/recipes/pasta.jpg`, '');
		const run = spawnSync('node', ['scripts/import-content.ts'], {
			encoding: 'utf8',
			env: {
				...process.env,
				DATABASE_PATH: `${tempDir()}/app.db`,
				CONTENT_PATH: valid(),
				PHOTOS_PATH: tempDir(),
				PHOTOS_INBOX_PATH: inbox
			}
		});
		expect(run.status).toBe(1);
		expect(run.stderr).toContain(`${inbox}/recipes/pasta.jpg: not a readable image`);
	});

	test('the site serves the photo of the inbox, shrunk', async () => {
		const site = await serve(
			valid(),
			{},
			{ 'recipes/pasta.jpg': await picture('jpeg', 4000, 3000) }
		);
		try {
			const response = await site.get('/foto/ricette/pasta');
			expect(response.status).toBe(200);
			const served = await sharp(Buffer.from(await response.arrayBuffer())).metadata();
			expect([served.format, served.width]).toEqual(['webp', 1200]);
		} finally {
			site.stop();
		}
	});
});

test.describe('npm run dev', () => {
	const dev = async (contentPath: string, databasePath: string) => {
		const port = await freePort();
		const run = start(
			{ DATABASE_PATH: databasePath, CONTENT_PATH: contentPath, PHOTOS_PATH: tempDir() },
			['run', 'dev', '--', '--port', String(port), '--strictPort']
		);
		await waitUntilReachable('localhost', port);
		return { ...run, get: (path: string) => fetch(`http://localhost:${port}${path}`) };
	};

	test('serves /schedario on a database with no migration applied', async () => {
		const databasePath = `${tempDir()}/app.db`;
		const { stop, get } = await dev(valid(), databasePath);
		try {
			expect((await get('/schedario')).status).toBe(200);
			expect(recipes(databasePath)).toEqual([{ id: 'pasta' }]);
		} finally {
			stop();
		}
	});

	test('invalid content is reported and the dev server answers', async () => {
		const { stop, get, output } = await dev(invalid(), `${tempDir()}/app.db`);
		try {
			expect(output()).toContain("course has unknown id 'primi'");
			expect((await get('/')).status).toBe(200);
		} finally {
			stop();
		}
	});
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
				`echo "$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:$PORT/")" >> '${log}.status'`,
				`[ "$1" = "-a" ] && [ -n "$OPEN_FAILS" ] && exit 1`,
				'exit 0'
			].join('\n')
		);
		chmodSync(fake, 0o755);
		port ??= await freePort();
		const databasePath = `${dir}/app.db`;
		spawnSync('node', ['scripts/migrate.ts'], {
			env: { ...process.env, DATABASE_PATH: databasePath }
		});
		const child = spawn('node', ['scripts/site.ts', ...args], {
			env: {
				...process.env,
				DATABASE_PATH: databasePath,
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
