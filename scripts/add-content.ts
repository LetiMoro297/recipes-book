import { createDb, defaultDatabasePath } from '../src/lib/server/db/index.ts';
import { runMigrations } from '../src/lib/server/db/migrate.ts';
import {
	defaultContentPath,
	defaultPhotosInboxPath,
	defaultPhotosPath
} from '../src/lib/server/content/paths.ts';
import { runAddContent } from '../src/lib/server/add-content/terminal.ts';
import { terminalIo } from '../src/lib/server/add-content/terminal-io.ts';

const db = createDb(defaultDatabasePath());
runMigrations(db);
const io = terminalIo();
try {
	process.exitCode = await runAddContent(io, {
		db,
		paths: {
			contentPath: defaultContentPath(),
			photosPath: defaultPhotosPath(),
			photosInboxPath: defaultPhotosInboxPath()
		}
	});
} finally {
	io.close();
}
