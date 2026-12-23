// Changes the ONLINE database: run by the deploy workflow only, so deliberately not an npm script.
import { openOnlineDb } from '../src/lib/server/db/local.ts';
import { updateDatabase } from '../src/lib/server/db/update.ts';
import { defaultContentPath, defaultPhotosPath } from '../src/lib/server/content/paths.ts';
import { reportImport } from '../src/lib/server/content/report.ts';

const missing = ['CLOUDFLARE_API_TOKEN', 'CLOUDFLARE_ACCOUNT_ID', 'D1_DATABASE_ID'].filter(
	(name) => !process.env[name]
);
if (missing.length) {
	console.error(`Missing: ${missing.join(', ')}. The online database was not touched.`);
	process.exit(1);
}

const { db, close } = await openOnlineDb();
try {
	const result = await updateDatabase(db, {
		contentPath: defaultContentPath(),
		photosPath: defaultPhotosPath()
	});
	reportImport(result);
} finally {
	await close();
}
