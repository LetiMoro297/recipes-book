import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { createDb, defaultDatabasePath, type Db } from './index.ts';
import { tempDir } from './temp-dir.ts';

let db: Db | undefined;
afterEach(() => db?.$client.close());

describe('createDb', () => {
	it('creates the file and its missing directory', () => {
		const path = join(tempDir(), 'nested/dir/test.db');
		db = createDb(path);
		expect(existsSync(path)).toBe(true);
	});

	it('enables foreign keys and WAL', () => {
		db = createDb(join(tempDir(), 'test.db'));
		expect(db.$client.pragma('foreign_keys', { simple: true })).toBe(1);
		expect(db.$client.pragma('journal_mode', { simple: true })).toBe('wal');
	});
});

describe('defaultDatabasePath', () => {
	it('is data/recipes.db unless DATABASE_PATH is set, and that default is git-ignored', () => {
		const saved = process.env.DATABASE_PATH;
		delete process.env.DATABASE_PATH;
		expect(defaultDatabasePath()).toBe('data/recipes.db');
		process.env.DATABASE_PATH = 'custom.db';
		expect(defaultDatabasePath()).toBe('custom.db');
		if (saved === undefined) delete process.env.DATABASE_PATH;
		else process.env.DATABASE_PATH = saved;
		expect(execFileSync('git', ['check-ignore', 'data/recipes.db']).toString().trim()).toBe(
			'data/recipes.db'
		);
	});
});
