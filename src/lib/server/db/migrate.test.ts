import { execFileSync, spawnSync } from 'node:child_process';
import {
	cpSync,
	existsSync,
	mkdirSync,
	readdirSync,
	readFileSync,
	statSync,
	writeFileSync
} from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { dump, rows } from '../content/test-support.ts';
import type { Db } from './index.ts';
import { openLocalDb } from './local.ts';
import { runMigrations } from './migrate.ts';
import { tempDir } from './temp-dir.ts';

let close: (() => Promise<void>) | undefined;
afterEach(async () => {
	await close?.();
	close = undefined;
});
const open = async (path = tempDir()) => {
	const local = await openLocalDb(path);
	close = local.close;
	return local.db;
};

const committed = (
	JSON.parse(readFileSync('drizzle/meta/_journal.json', 'utf8')) as { entries: unknown[] }
).entries.length;

const applied = async (db: Db) =>
	(await rows(db, 'SELECT count(*) AS n FROM __drizzle_migrations'))[0].n;

describe('runMigrations', () => {
	it('applies the committed migrations on a new database', async () => {
		const db = await open();
		await runMigrations(db);
		expect(await applied(db)).toBe(committed);
	});

	it('is idempotent', async () => {
		const db = await open();
		await runMigrations(db);
		await runMigrations(db);
		expect(await applied(db)).toBe(committed);
	});

	/** The committed migrations up to the one before `tag`. */
	const before = (tag: string) => {
		const old = join(tempDir(), 'migrations');
		cpSync('drizzle', old, { recursive: true });
		const journal = join(old, 'meta/_journal.json');
		const meta = JSON.parse(readFileSync(journal, 'utf8')) as { entries: { tag: string }[] };
		meta.entries = meta.entries.slice(
			0,
			meta.entries.findIndex((e) => e.tag.startsWith(tag))
		);
		writeFileSync(journal, JSON.stringify(meta));
		return old;
	};

	it('gives the users of a database the level add, losing no user or session', async () => {
		const db = await open();
		await runMigrations(db, before('0008'));
		await rows(db, "INSERT INTO user VALUES (1, 'g1', 'a@b.it', 'A', 1, NULL)");
		await rows(db, "INSERT INTO user VALUES (2, 'g2', 'c@d.it', 'C', 1, 2)");
		await rows(db, "INSERT INTO session VALUES ('t', 1, 9)");
		await runMigrations(db);
		expect(await rows(db, 'SELECT id, level FROM user')).toEqual([
			{ id: 1, level: 'add' },
			{ id: 2, level: 'add' }
		]);
		expect(await rows(db, 'SELECT token_hash FROM session')).toEqual([{ token_hash: 't' }]);
	});

	it('keeps no name or email in the log', async () => {
		const db = await open();
		await runMigrations(db);
		const columns = await rows(db, "SELECT name FROM pragma_table_info('activity')");
		expect(columns.map((c) => c.name)).toEqual([
			'id',
			'at',
			'action',
			'user_id',
			'target_user_id',
			'detail'
		]);
	});

	it('adds group_name to a database holding lines and steps, kept with a null group', async () => {
		const old = before('0004');

		const db = await open();
		await runMigrations(db, old);
		const inserts = `
			INSERT INTO ingredient_category VALUES ('c', 'Cat', 0);
			INSERT INTO course VALUES ('co', 'Corso', 0);
			INSERT INTO ingredient (id, name, category_id, cost, diet) VALUES ('i', 'Uova', 'c', 'low', 'vegetarian');
			INSERT INTO recipe (id, title, description, servings, prep_minutes, difficulty, course_id)
				VALUES ('r', 'Torta', 'Dolce', 4, 10, 2, 'co');
			INSERT INTO recipe_ingredient (recipe_id, position, ingredient_id) VALUES ('r', 0, 'i');
			INSERT INTO recipe_step (recipe_id, position, text) VALUES ('r', 0, 'Mescolare.');
		`;
		for (const insert of inserts.split(';\n').filter((q) => q.trim())) await rows(db, insert);
		await runMigrations(db);

		expect(await applied(db)).toBe(committed);
		const groups = (table: string) =>
			rows(db, `SELECT recipe_id, position, group_name FROM ${table}`);
		const row = { recipe_id: 'r', position: 0, group_name: null };
		expect(await groups('recipe_ingredient')).toEqual([row]);
		expect(await groups('recipe_step')).toEqual([row]);
	});

	it('adds no_allergens to a database with content, false for every ingredient, losing nothing', async () => {
		const db = await open();
		await runMigrations(db, before('0010'));
		const inserts = [
			"INSERT INTO ingredient_category VALUES ('c', 'Cat', 0)",
			"INSERT INTO course VALUES ('co', 'Corso', 0)",
			"INSERT INTO ingredient (id, name, category_id, cost, diet) VALUES ('i', 'Latte', 'c', 'low', 'vegetarian')",
			"INSERT INTO ingredient (id, name, category_id, cost, diet) VALUES ('s', 'Sale', 'c', 'low', 'vegan')",
			"INSERT INTO ingredient_allergen VALUES ('i', 'milk')",
			`INSERT INTO recipe (id, title, description, servings, prep_minutes, difficulty, course_id)
				VALUES ('r', 'Torta', 'Dolce', 4, 10, 2, 'co')`,
			"INSERT INTO recipe_ingredient (recipe_id, position, ingredient_id) VALUES ('r', 0, 'i'), ('r', 1, 's')"
		];
		for (const insert of inserts) await rows(db, insert);
		await runMigrations(db);

		expect(await rows(db, 'SELECT id, no_allergens FROM ingredient ORDER BY id')).toEqual([
			{ id: 'i', no_allergens: 0 },
			{ id: 's', no_allergens: 0 }
		]);
		expect(await rows(db, 'SELECT * FROM ingredient_allergen')).toEqual([
			{ ingredient_id: 'i', allergen: 'milk' }
		]);
		expect(await rows(db, 'SELECT ingredient_id FROM recipe_ingredient')).toHaveLength(2);
		expect(await rows(db, 'PRAGMA foreign_key_check')).toEqual([]);
	});

	it('adds the version 1 and the deleted mark to a database with content, changing nothing else', async () => {
		const db = await open();
		await runMigrations(db, before('0011'));
		const inserts = [
			"INSERT INTO ingredient_category VALUES ('c', 'Cat', 0)",
			"INSERT INTO course VALUES ('co', 'Corso', 0)",
			"INSERT INTO tool VALUES ('t', 'Forno')",
			"INSERT INTO ingredient (id, name, category_id, cost, diet) VALUES ('i', 'Uova', 'c', 'low', 'vegetarian')",
			`INSERT INTO recipe (id, title, description, servings, prep_minutes, difficulty, course_id)
				VALUES ('r', 'Torta', 'Dolce', 4, 10, 2, 'co'), ('s', 'Pane', 'Buono', 2, 5, 1, 'co')`,
			"INSERT INTO recipe_tool VALUES ('r', 0, 't')",
			"INSERT INTO recipe_ingredient (recipe_id, position, ingredient_id) VALUES ('r', 0, 'i')",
			"INSERT INTO recipe_step (recipe_id, position, text) VALUES ('r', 0, 'Mescolare.')",
			"INSERT INTO recipe_photo VALUES ('r', 'AAAA')"
		];
		for (const insert of inserts) await rows(db, insert);
		const old = await dump(db);
		await runMigrations(db);

		expect(await dump(db)).toEqual({
			...old,
			recipe: old.recipe.map((r) => ({ ...r, version: 1 })),
			ingredient: old.ingredient.map((i) => ({ ...i, version: 1, deleted: 0 }))
		});
		for (const [file, table] of [
			['0011_add_recipe_version', 'recipe'],
			['0012_wealthy_thanos', 'ingredient'],
			['0013_luxuriant_amazoness', 'ingredient']
		]) {
			const migration = readFileSync(`drizzle/${file}.sql`, 'utf8');
			expect(migration.trim()).toMatch(new RegExp(`^ALTER TABLE \`${table}\` ADD [^;]*;$`));
		}
	});

	it('creates a table added to a schema through a generated migration', async () => {
		const dir = tempDir();
		writeFileSync(
			join(dir, 'schema.ts'),
			`import { sqliteTable, integer } from 'drizzle-orm/sqlite-core';
export const probe = sqliteTable('probe', { id: integer().primaryKey() });`
		);
		execFileSync('node_modules/.bin/drizzle-kit', [
			'generate',
			'--dialect=sqlite',
			`--schema=${join(dir, 'schema.ts')}`,
			`--out=${join(dir, 'migrations')}`
		]);
		expect(readdirSync(join(dir, 'migrations')).some((f) => f.endsWith('.sql'))).toBe(true);

		const db = await open();
		await runMigrations(db, join(dir, 'migrations'));
		expect(await rows(db, 'SELECT count(*) AS n FROM probe')).toEqual([{ n: 0 }]);
	}, 30_000);

	it('applies none of the pending migrations when one fails', async () => {
		const folder = join(tempDir(), 'migrations');
		mkdirSync(join(folder, 'meta'), { recursive: true });
		const entry = (idx: number, tag: string) => ({ idx, when: idx + 1, tag, breakpoints: true });
		const entries = [entry(0, '0000_good'), entry(1, '0001_bad')];
		writeFileSync(join(folder, 'meta/_journal.json'), JSON.stringify({ entries }));
		writeFileSync(join(folder, '0000_good.sql'), 'CREATE TABLE good (id integer);');
		writeFileSync(join(folder, '0001_bad.sql'), 'CREATE TABL bad;');
		const db = await open();
		await expect(runMigrations(db, folder)).rejects.toThrow();
		expect(await rows(db, "SELECT name FROM sqlite_master WHERE name = 'good'")).toEqual([]);
		expect(await applied(db)).toBe(0);
	});
});

describe('npm run db:migrate', () => {
	it('creates the database in a missing folder, twice without error, and not in data/d1', async () => {
		const path = join(tempDir(), 'missing', 'd1');
		const state = () => (existsSync('data/d1') ? statSync('data/d1').mtimeMs : undefined);
		const before = state();
		for (let i = 0; i < 2; i++) {
			const run = spawnSync('npm', ['run', 'db:migrate'], {
				env: { ...process.env, D1_STATE_PATH: path },
				encoding: 'utf8'
			});
			expect(run.status, run.stderr).toBe(0);
		}
		expect(state()).toBe(before);
		expect(await applied(await open(path))).toBe(committed);
	}, 60_000);
});
