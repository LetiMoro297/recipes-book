import { createDb, defaultDatabasePath } from '../src/lib/server/db/index.ts';
import { runMigrations } from '../src/lib/server/db/migrate.ts';
import { formatErrors } from '../src/lib/server/content/errors.ts';
import { importContent } from '../src/lib/server/content/import.ts';
import {
	defaultContentPath,
	defaultPhotosInboxPath,
	defaultPhotosPath
} from '../src/lib/server/content/paths.ts';

const db = createDb(defaultDatabasePath());
runMigrations(db);
const result = await importContent(db, {
	contentPath: defaultContentPath(),
	photosPath: defaultPhotosPath(),
	photosInboxPath: defaultPhotosInboxPath()
});
const count = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
if (result.ok) {
	console.log(
		`Content imported: ${count(result.recipes, 'recipe')} and ${count(result.ingredients, 'ingredient')}.`
	);
} else {
	console.error(formatErrors(result.errors));
	process.exitCode = 1;
}
