import { openLocalDb } from '../src/lib/server/db/local.ts';
import { runMigrations } from '../src/lib/server/db/migrate.ts';

const { db, close } = await openLocalDb();
try {
	await runMigrations(db);
} finally {
	await close();
}
