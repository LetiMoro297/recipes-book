import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { createDb, type Db } from './index.ts';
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
