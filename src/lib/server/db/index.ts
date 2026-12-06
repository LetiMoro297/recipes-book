import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import * as schema from './schema.ts';

export const defaultDatabasePath = () => process.env.DATABASE_PATH ?? 'data/recipes.db';

/** Opens (creating it and its directory if needed) the SQLite file at `path`. */
export function createDb(path: string) {
	mkdirSync(dirname(path), { recursive: true });
	const sqlite = new Database(path);
	sqlite.pragma('journal_mode = WAL');
	sqlite.pragma('foreign_keys = ON');
	return drizzle(sqlite, { schema });
}

export type Db = ReturnType<typeof createDb>;

let shared: Db | undefined;

/** The app's shared connection, created on first use from `DATABASE_PATH`. */
export const getDb = () => (shared ??= createDb(defaultDatabasePath()));
