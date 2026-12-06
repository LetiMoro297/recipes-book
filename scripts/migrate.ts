import { createDb, defaultDatabasePath } from '../src/lib/server/db/index.ts';
import { runMigrations } from '../src/lib/server/db/migrate.ts';

runMigrations(createDb(defaultDatabasePath()));
