import Database from 'better-sqlite3';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { networkInterfaces } from 'node:os';
import { expect, test } from '@playwright/test';
import { freePort, reachable, start, tempDir, waitUntilReachable } from './support.ts';

const lanAddress = Object.values(networkInterfaces())
	.flat()
	.find((i) => i?.family === 'IPv4' && !i.internal)?.address;

test.describe('server', () => {
	test('listens on loopback only by default', async () => {
		const port = await freePort();
		const { stop } = start({ PORT: String(port), DATABASE_PATH: `${tempDir()}/app.db` });
		try {
			await waitUntilReachable('127.0.0.1', port);
			if (lanAddress) expect(await reachable(lanAddress, port)).toBe(false);
		} finally {
			stop();
		}
	});

	test('HOST=0.0.0.0 makes the server listen on all interfaces', async () => {
		// Checked from the start-up report: no inbound connection from the network is made.
		const port = await freePort();
		const { stop, output } = start({
			PORT: String(port),
			DATABASE_PATH: `${tempDir()}/app.db`,
			HOST: '0.0.0.0'
		});
		try {
			await expect.poll(output, { timeout: 30_000 }).toContain(`http://0.0.0.0:${port}`);
		} finally {
			stop();
		}
	});

	test('start creates a missing database file', async () => {
		const port = await freePort();
		const path = `${tempDir()}/new/app.db`;
		const { stop } = start({ PORT: String(port), DATABASE_PATH: path });
		try {
			await waitUntilReachable('127.0.0.1', port);
			expect(existsSync(path)).toBe(true);
		} finally {
			stop();
		}
	});

	test('a failing migration stops the start', async () => {
		const port = await freePort();
		const path = `${tempDir()}/broken.db`;
		writeFileSync(path, 'this is not a SQLite database, at all, not even close to one'.repeat(5));
		const { exited } = start({ PORT: String(port), DATABASE_PATH: path });
		expect(await exited).not.toBe(0);
		expect(await reachable('127.0.0.1', port)).toBe(false);
	});
});

const lists = {
	'ingredient-categories.yaml': '- {id: verdura, name: Verdura}\n',
	'courses.yaml': '- {id: primo, name: Primo}\n',
	'tools.yaml': '- {id: forno, name: Forno}\n',
	'units.yaml': '- {id: g, name: g}\n'
};
const ingredient = 'name: Pomodoro\ncategory: verdura\ncost: low\ndiet: vegan\n';
const recipe = (course: string) =>
	`title: Pasta\ndescription: Semplice\nservings: 2\nprep_minutes: 5\ndifficulty: 1\ncourse: ${course}\ningredients:\n  - ingredient: pomodoro\nsteps:\n  - Cuocere\n`;

/** A content folder with one ingredient and one recipe (`course` can be made unknown). */
function content(course = 'primo') {
	const dir = `${tempDir()}/content`;
	mkdirSync(`${dir}/recipes`, { recursive: true });
	mkdirSync(`${dir}/ingredients`);
	for (const [name, text] of Object.entries(lists)) writeFileSync(`${dir}/${name}`, text);
	writeFileSync(`${dir}/ingredients/pomodoro.yaml`, ingredient);
	writeFileSync(`${dir}/recipes/pasta.yaml`, recipe(course));
	return dir;
}

const recipes = (databasePath: string) => {
	const db = new Database(databasePath, { readonly: true });
	try {
		return db.prepare('select id from recipe').all();
	} finally {
		db.close();
	}
};

test.describe('content import at start', () => {
	test('valid content is in the database once the server answers', async () => {
		const port = await freePort();
		const databasePath = `${tempDir()}/app.db`;
		const { stop } = start({
			PORT: String(port),
			DATABASE_PATH: databasePath,
			CONTENT_PATH: content(),
			PHOTOS_PATH: tempDir()
		});
		try {
			await waitUntilReachable('127.0.0.1', port);
			expect(recipes(databasePath)).toEqual([{ id: 'pasta' }]);
		} finally {
			stop();
		}
	});

	test('invalid content keeps the previous data and the server answers', async () => {
		const databasePath = `${tempDir()}/app.db`;
		const first = await freePort();
		const run = start({
			PORT: String(first),
			DATABASE_PATH: databasePath,
			CONTENT_PATH: content(),
			PHOTOS_PATH: tempDir()
		});
		try {
			await waitUntilReachable('127.0.0.1', first);
		} finally {
			run.stop();
		}
		await run.exited;

		const port = await freePort();
		const { stop, output } = start({
			PORT: String(port),
			DATABASE_PATH: databasePath,
			CONTENT_PATH: content('primi'),
			PHOTOS_PATH: tempDir()
		});
		try {
			await waitUntilReachable('127.0.0.1', port);
			expect(output()).toContain("course has unknown id 'primi'");
			expect(output()).toContain('the database was not changed');
			expect(recipes(databasePath)).toEqual([{ id: 'pasta' }]);
		} finally {
			stop();
		}
	});

	test('a missing content folder is reported and the server answers', async () => {
		const port = await freePort();
		const databasePath = `${tempDir()}/app.db`;
		const { stop, output } = start({
			PORT: String(port),
			DATABASE_PATH: databasePath,
			CONTENT_PATH: `${tempDir()}/nope`
		});
		try {
			await waitUntilReachable('127.0.0.1', port);
			expect(output()).toContain('content folder not found');
			expect(recipes(databasePath)).toEqual([]);
		} finally {
			stop();
		}
	});
});
