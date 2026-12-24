import { openLocalDb } from '../src/lib/server/db/local.ts';
import { runMigrations } from '../src/lib/server/db/migrate.ts';
import { importContent } from '../src/lib/server/content/import.ts';
import { defaultContentPath, defaultPhotosPath } from '../src/lib/server/content/paths.ts';
import { reportImport } from '../src/lib/server/content/report.ts';

const { db, close } = await openLocalDb();
try {
	await runMigrations(db);
	const result = await importContent(db, {
		contentPath: defaultContentPath(),
		photosPath: defaultPhotosPath()
	});
	reportImport(result);
} finally {
	await close();
}
