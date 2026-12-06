import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import type { Db } from './index.ts';

/** Applies the pending migrations of `migrationsFolder` (the committed `drizzle/` by default). */
export const runMigrations = (db: Db, migrationsFolder = 'drizzle') =>
	migrate(db, { migrationsFolder });
