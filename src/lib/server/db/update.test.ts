import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { defaultContentPath, defaultPhotosPath } from '../content/paths.ts';
import { dump, ingredientWith, project, rows } from '../content/test-support.ts';
import { openLocalDb } from './local.ts';
import { tempDir } from './temp-dir.ts';
import { updateDatabase } from './update.ts';

const closers: (() => Promise<void>)[] = [];
afterAll(async () => {
	for (const close of closers) await close();
});
const open = async () => {
	const { db, close } = await openLocalDb(tempDir());
	closers.push(close);
	return db;
};

const committed = (
	JSON.parse(readFileSync('drizzle/meta/_journal.json', 'utf8')) as { entries: unknown[] }
).entries.length;
const applied = async (db: Awaited<ReturnType<typeof open>>) =>
	(await rows(db, 'select count(*) as n from __drizzle_migrations'))[0].n;
const repository = { contentPath: defaultContentPath(), photosPath: defaultPhotosPath() };

describe('updateDatabase', { timeout: 60_000 }, () => {
	it('migrates and loads an empty database, then leaves it alone', async () => {
		const db = await open();
		expect(await updateDatabase(db, repository)).toMatchObject({
			ok: true,
			alreadyLoaded: false
		});
		expect(await applied(db)).toBe(committed);
		const content = await dump(db);
		for (const table of ['course', 'unit', 'ingredient', 'recipe', 'recipe_photo']) {
			expect(content[table].length, table).toBeGreaterThan(0);
		}
		for (const table of ['user', 'session', 'invite']) {
			expect(await rows(db, `select * from ${table}`)).toEqual([]);
		}

		// A recipe added from the site.
		await rows(
			db,
			`insert into recipe (id, title, description, servings, prep_minutes, difficulty, course_id)
				select 'mia', 'Mia', 'x', 1, 1, 1, id from course limit 1`
		);
		const before = await dump(db);
		expect(await updateDatabase(db, repository)).toEqual({ ok: true, alreadyLoaded: true });
		expect(await applied(db)).toBe(committed);
		expect(await dump(db)).toEqual(before);
	});

	it('names the invalid file and writes no content', async () => {
		const db = await open();
		const dirs = project({ 'content/ingredients/pomodoro.yaml': ingredientWith('cost: cheap') });
		const result = await updateDatabase(db, dirs);
		expect(result).toMatchObject({
			ok: false,
			errors: [{ path: join(dirs.contentPath, 'ingredients/pomodoro.yaml') }]
		});
		expect(Object.values(await dump(db)).flat()).toEqual([]);
	});

	it('applies no pending migration and loads nothing when one fails', async () => {
		const folder = join(tempDir(), 'migrations');
		cpSync('drizzle', folder, { recursive: true });
		const journal = join(folder, 'meta/_journal.json');
		const meta = JSON.parse(readFileSync(journal, 'utf8'));
		const last = meta.entries.at(-1);
		for (const [i, tag] of ['good', 'bad'].entries()) {
			meta.entries.push({ ...last, idx: last.idx + i + 1, when: last.when + i + 1, tag });
		}
		writeFileSync(journal, JSON.stringify(meta));
		writeFileSync(join(folder, 'good.sql'), 'CREATE TABLE good (id integer);');
		writeFileSync(join(folder, 'bad.sql'), 'CREATE TABL bad;');
		const db = await open();
		await expect(updateDatabase(db, repository, folder)).rejects.toThrow();
		expect(
			await rows(db, 'select name from sqlite_master where name in ("good", "recipe")')
		).toEqual([]);
		expect(await applied(db)).toBe(0);
	});
});

describe('scripts/update-online-db.ts', () => {
	it('without settings, names them and creates no database', () => {
		const state = join(tempDir(), 'd1');
		const env: NodeJS.ProcessEnv = { ...process.env, D1_STATE_PATH: state };
		delete env.CLOUDFLARE_API_TOKEN;
		delete env.CLOUDFLARE_ACCOUNT_ID;
		delete env.D1_DATABASE_ID;
		const run = spawnSync('node', ['scripts/update-online-db.ts'], { env, encoding: 'utf8' });
		expect(run.status).toBe(1);
		expect(run.stderr).toContain(
			'Missing: CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID, D1_DATABASE_ID'
		);
		expect(existsSync(state)).toBe(false);
	}, 30_000);

	it('is run by no npm script', () => {
		const { scripts } = JSON.parse(readFileSync('package.json', 'utf8'));
		expect(Object.values(scripts).join('\n')).not.toContain('update-online-db');
	});
});
