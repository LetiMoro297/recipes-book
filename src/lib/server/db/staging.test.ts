import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { dump, project, recipeWith, rows } from '../content/test-support.ts';
import type { Db } from './index.ts';
import { openLocalDb } from './local.ts';
import { resetDatabase, updateStagingDb } from './staging.ts';
import { tempDir } from './temp-dir.ts';

const closers: (() => Promise<void>)[] = [];
afterEach(async () => {
	for (const close of closers.splice(0)) await close();
	vi.unstubAllEnvs();
	vi.restoreAllMocks();
	process.exitCode = undefined;
});
const open = async () => {
	const { db, close } = await openLocalDb(tempDir());
	closers.push(close);
	return db;
};
const content = (files?: Parameters<typeof project>[0]) => {
	const { contentPath, photosPath } = project(files);
	vi.stubEnv('CONTENT_PATH', contentPath);
	vi.stubEnv('PHOTOS_PATH', photosPath);
};
const tables = async (db: Db) =>
	(await rows(db, "select name from sqlite_master where type = 'table'"))
		.map((t) => String(t.name))
		.filter((name) => !name.startsWith('_cf_') && !name.startsWith('sqlite_'));
const everything = async (db: Db) =>
	Object.fromEntries(
		await Promise.all(
			(await tables(db)).map(async (t) => [t, await rows(db, `select * from "${t}"`)] as const)
		)
	);

// The script itself needs Cloudflare: what it does to the database is `updateStagingDb`, run here on a
// local one.
describe('the staging database update', { timeout: 60_000 }, () => {
	it('New database', async () => {
		vi.spyOn(console, 'log').mockImplementation(() => {});
		const db = await open();
		await updateStagingDb(db, false);
		expect(process.exitCode).toBeUndefined();

		const files = (dir: string) => readdirSync(join('tests/fixtures/content', dir)).length;
		const count = async (table: string) =>
			(await rows(db, `select count(*) as n from ${table}`))[0].n;
		expect(await count('recipe')).toBe(files('recipes'));
		expect(await count('ingredient')).toBe(files('ingredients'));
		expect(await count('recipe_photo')).toBe(files('photos/recipes'));
		expect(await count('ingredient_photo')).toBe(files('photos/ingredients'));
		for (const list of ['ingredient_category', 'course', 'tool', 'unit']) {
			expect(await count(list)).toBeGreaterThan(0);
		}
		const journal = JSON.parse(readFileSync('drizzle/meta/_journal.json', 'utf8'));
		expect(await count('__drizzle_migrations')).toBe(journal.entries.length);
	});

	it('Data kept across deploys', async () => {
		vi.spyOn(console, 'log').mockImplementation(() => {});
		content({ 'content/recipes/riso.yaml': recipeWith('title: Riso') });
		const db = await open();
		await updateStagingDb(db, false);
		await rows(
			db,
			"insert into recipe (id, title, description, servings, prep_minutes, difficulty, course_id) values ('nuova', 'Nuova', 'x', 1, 1, 1, 'primo')"
		);
		await rows(db, "delete from recipe where id = 'riso'");
		const before = await everything(db);
		await updateStagingDb(db, false);
		expect(await everything(db)).toEqual(before);
	});

	it('Invalid data', async () => {
		const error = vi.spyOn(console, 'error').mockImplementation(() => {});
		content({ 'content/recipes/pasta.yaml': recipeWith('servings: 0') });
		const db = await open();
		await updateStagingDb(db, false);
		expect(process.exitCode).toBe(1);
		expect(error.mock.calls.join()).toContain('pasta.yaml');
		expect(Object.values(await dump(db)).flat()).toEqual([]);
	});

	it('Reset', async () => {
		vi.spyOn(console, 'log').mockImplementation(() => {});
		content();
		const fresh = await open();
		await updateStagingDb(fresh, false);

		const db = await open();
		await updateStagingDb(db, false);
		for (const query of [
			"insert into recipe (id, title, description, servings, prep_minutes, difficulty, course_id) values ('nuova', 'Nuova', 'x', 1, 1, 1, 'primo')",
			"insert into user (id, google_id, email, name, created_at) values (1, 'g', 'a@b.it', 'A', 1)",
			"insert into session values ('t', 1, 9)",
			"insert into invite (token_hash, recipient, expires_at) values ('i', 'B', 9)",
			"insert into activity (at, action, user_id) values (1, 'sign_in', 1)"
		]) {
			await rows(db, query);
		}
		await updateStagingDb(db, true);

		expect(await dump(db)).toEqual(await dump(fresh));
		expect(await tables(db)).toEqual(await tables(fresh));
		for (const table of ['user', 'session', 'invite', 'activity']) {
			expect(await rows(db, `select * from ${table}`)).toEqual([]);
		}
	});

	it('Reset of an empty database', async () => {
		vi.spyOn(console, 'log').mockImplementation(() => {});
		content();
		const db = await open();
		await resetDatabase(db);
		await updateStagingDb(db, true);
		expect((await dump(db)).recipe).toHaveLength(1);
	});
});

describe('scripts/update-staging-db.ts', () => {
	const settings = [
		'CLOUDFLARE_API_TOKEN',
		'CLOUDFLARE_ACCOUNT_ID',
		'D1_DATABASE_ID',
		'PRODUCTION_D1_DATABASE_ID'
	];
	const run = (args: string[], values: Record<string, string>) => {
		const state = join(tempDir(), 'd1');
		const env: NodeJS.ProcessEnv = { ...process.env, D1_STATE_PATH: state };
		for (const name of settings) delete env[name];
		const result = spawnSync('node', ['scripts/update-staging-db.ts', ...args], {
			env: { ...env, ...values },
			encoding: 'utf8'
		});
		expect(existsSync(state)).toBe(false);
		return result;
	};

	it.each([[[]], [['--reset']]])(
		'Without settings %j',
		(args) => {
			const result = run(args, {});
			expect(result.status).toBe(1);
			expect(result.stderr).toContain(`Missing: ${settings.join(', ')}`);
		},
		30_000
	);

	it('Same id', () => {
		const values = Object.fromEntries(settings.map((name) => [name, 'same']));
		const result = run(['--reset'], values);
		expect(result.status).toBe(1);
		expect(result.stderr).toContain('is the production one');
	}, 30_000);

	it('Same id, written with other case and spaces', () => {
		const values = Object.fromEntries(settings.map((name) => [name, 'ab-12']));
		const result = run(['--reset'], { ...values, D1_DATABASE_ID: ' AB-12\n' });
		expect(result.status).toBe(1);
		expect(result.stderr).toContain('is the production one');
	}, 30_000);

	it('is run by no npm script', () => {
		const { scripts } = JSON.parse(readFileSync('package.json', 'utf8'));
		expect(Object.values(scripts).join('\n')).not.toContain('update-staging-db');
	});
});
