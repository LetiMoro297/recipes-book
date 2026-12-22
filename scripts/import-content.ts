import { openLocalDb } from '../src/lib/server/db/local.ts';
import { runMigrations } from '../src/lib/server/db/migrate.ts';
import { formatErrors } from '../src/lib/server/content/errors.ts';
import { importContent } from '../src/lib/server/content/import.ts';
import { defaultContentPath, defaultPhotosPath } from '../src/lib/server/content/paths.ts';

const { db, close } = await openLocalDb();
try {
	await runMigrations(db);
	const result = await importContent(db, {
		contentPath: defaultContentPath(),
		photosPath: defaultPhotosPath()
	});
	const count = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
	if (!result.ok) {
		console.error(formatErrors(result.errors));
		process.exitCode = 1;
	} else if (result.alreadyLoaded) {
		console.log('Content already loaded: the database was not changed.');
	} else {
		console.log(
			`Content imported: ${count(result.recipes, 'recipe')} and ${count(result.ingredients, 'ingredient')}.`
		);
	}
} finally {
	await close();
}
