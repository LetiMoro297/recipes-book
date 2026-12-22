import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import Database from 'better-sqlite3';
import { afterEach, describe, expect, it } from 'vitest';
import { createDb, defaultDatabasePath, type Db } from './index.ts';
import { runMigrations } from './migrate.ts';
import { tempDir } from './temp-dir.ts';

let db: Db | undefined;
afterEach(() => db?.$client.close());

const committed = (
	JSON.parse(readFileSync('drizzle/meta/_journal.json', 'utf8')) as { entries: unknown[] }
).entries.length;

const applied = (db: Db) =>
	db.$client.prepare('SELECT count(*) AS n FROM __drizzle_migrations').get() as { n: number };

describe('runMigrations', () => {
	it('applies the committed migrations on a new database', () => {
		db = createDb(join(tempDir(), 'test.db'));
		runMigrations(db);
		expect(applied(db).n).toBe(committed);
	});

	it('is idempotent', () => {
		db = createDb(join(tempDir(), 'test.db'));
		runMigrations(db);
		runMigrations(db);
		expect(applied(db).n).toBe(committed);
	});

	it('adds group_name to a database holding lines and steps, kept with a null group', () => {
		const dir = tempDir();
		const old = join(dir, 'migrations');
		cpSync('drizzle', old, { recursive: true });
		const journal = join(old, 'meta/_journal.json');
		const meta = JSON.parse(readFileSync(journal, 'utf8')) as { entries: { tag: string }[] };
		meta.entries = meta.entries.slice(
			0,
			meta.entries.findIndex((e) => e.tag.startsWith('0004'))
		);
		writeFileSync(journal, JSON.stringify(meta));

		db = createDb(join(dir, 'test.db'));
		runMigrations(db, old);
		db.$client.exec(`
			INSERT INTO ingredient_category VALUES ('c', 'Cat', 0);
			INSERT INTO course VALUES ('co', 'Corso', 0);
			INSERT INTO ingredient (id, name, category_id, cost, diet) VALUES ('i', 'Uova', 'c', 'low', 'vegetarian');
			INSERT INTO recipe (id, title, description, servings, prep_minutes, difficulty, course_id)
				VALUES ('r', 'Torta', 'Dolce', 4, 10, 2, 'co');
			INSERT INTO recipe_ingredient (recipe_id, position, ingredient_id) VALUES ('r', 0, 'i');
			INSERT INTO recipe_step (recipe_id, position, text) VALUES ('r', 0, 'Mescolare.');
		`);
		runMigrations(db);

		expect(applied(db).n).toBe(committed);
		const rows = (table: string) =>
			db!.$client.prepare(`SELECT recipe_id, position, group_name FROM ${table}`).all();
		const row = { recipe_id: 'r', position: 0, group_name: null };
		expect(rows('recipe_ingredient')).toEqual([row]);
		expect(rows('recipe_step')).toEqual([row]);
	});

	it('creates a table added to a schema through a generated migration', () => {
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

		db = createDb(join(dir, 'test.db'));
		runMigrations(db, join(dir, 'migrations'));
		expect(db.$client.prepare('SELECT count(*) AS n FROM probe').get()).toEqual({ n: 0 });
	}, 30_000);
});

describe('scripts/migrate.ts', () => {
	it('creates the database and its missing directory on an empty location', () => {
		const path = join(tempDir(), 'missing', 'recipes.db');
		const run = spawnSync(process.execPath, ['scripts/migrate.ts'], {
			env: { ...process.env, DATABASE_PATH: path },
			encoding: 'utf8'
		});
		expect(run.status, run.stderr).toBe(0);
		expect(existsSync(path)).toBe(true);

		const sqlite = new Database(path, { readonly: true });
		try {
			const tables = sqlite
				.prepare("SELECT name FROM sqlite_master WHERE type = 'table'")
				.pluck()
				.all() as string[];
			expect(tables).toEqual(
				expect.arrayContaining(['recipe', 'ingredient', '__drizzle_migrations'])
			);
		} finally {
			sqlite.close();
		}
	}, 30_000);

	it('defaults to data/recipes.db, which is git-ignored', () => {
		const saved = process.env.DATABASE_PATH;
		delete process.env.DATABASE_PATH;
		try {
			expect(defaultDatabasePath()).toBe('data/recipes.db');
		} finally {
			if (saved === undefined) delete process.env.DATABASE_PATH;
			else process.env.DATABASE_PATH = saved;
		}
		expect(execFileSync('git', ['check-ignore', 'data/recipes.db']).toString().trim()).toBe(
			'data/recipes.db'
		);
	});
});
