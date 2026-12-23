import { migrate } from 'drizzle-orm/d1/migrator';
import type { Db } from './index.ts';

/** Applies the pending migrations of `migrationsFolder` (the committed `drizzle/` by default), all or none. */
export const runMigrations = (db: Db, migrationsFolder = 'drizzle') =>
	migrate(db, { migrationsFolder });
