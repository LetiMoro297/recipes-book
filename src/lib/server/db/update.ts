import { importContent } from '../content/import.ts';
import type { Db } from './index.ts';
import { runMigrations } from './migrate.ts';

/**
 * What a deploy does to the online database: the pending migrations, then the first load of the content,
 * which leaves a database with content as it is.
 */
export async function updateDatabase(
	db: Db,
	paths: { contentPath: string; photosPath: string },
	migrationsFolder?: string
) {
	await runMigrations(db, migrationsFolder);
	return importContent(db, paths);
}
