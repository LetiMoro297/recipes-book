// Changes the STAGING database (`--reset` deletes it all first): run by the staging workflow only, so
// deliberately not an npm script.
import { openOnlineDb } from '../src/lib/server/db/local.ts';
import { updateStagingDb } from '../src/lib/server/db/staging.ts';

const missing = [
	'CLOUDFLARE_API_TOKEN',
	'CLOUDFLARE_ACCOUNT_ID',
	'D1_DATABASE_ID',
	'PRODUCTION_D1_DATABASE_ID'
].filter((name) => !process.env[name]);
if (missing.length) {
	console.error(`Missing: ${missing.join(', ')}. No database was touched.`);
	process.exit(1);
}
const normalized = (name: string) => process.env[name]!.trim().toLowerCase();
if (normalized('D1_DATABASE_ID') === normalized('PRODUCTION_D1_DATABASE_ID')) {
	console.error('The staging database id is the production one. No database was touched.');
	process.exit(1);
}

const { db, close } = await openOnlineDb();
try {
	await updateStagingDb(db, process.argv.includes('--reset'));
} finally {
	await close();
}
