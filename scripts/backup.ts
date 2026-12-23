// Reads the ONLINE database and pushes to the `backup` branch: run by the backup workflow only, so
// deliberately not an npm script.
import { openOnlineDb } from '../src/lib/server/db/local.ts';
import { exportContent } from '../src/lib/server/backup/export.ts';
import { publish } from '../src/lib/server/backup/publish.ts';

const missing = ['CLOUDFLARE_API_TOKEN', 'CLOUDFLARE_ACCOUNT_ID', 'D1_DATABASE_ID'].filter(
	(name) => !process.env[name]
);
if (missing.length) {
	console.error(`Missing: ${missing.join(', ')}. Nothing was backed up.`);
	process.exit(1);
}

const { db, close } = await openOnlineDb();
try {
	const pushed = await publish(process.cwd(), (out, previous) => exportContent(db, out, previous));
	console.log(pushed ? 'Backup committed on `backup`.' : 'Nothing changed: no commit.');
} finally {
	await close();
}
