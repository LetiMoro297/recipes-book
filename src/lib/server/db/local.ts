import './tools-env.ts';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import type { D1Database } from '@cloudflare/workers-types';
import { getPlatformProxy } from 'wrangler';
import { createDb } from './index.ts';
import { databaseId, defaultStatePath } from './local-state.ts';

/** Opens the local D1 of commands and tests, creating its folder if needed. `close` must be called at the end. */
export async function openLocalDb(statePath = defaultStatePath()) {
	// Wrangler reads its configuration only from a file.
	const dir = mkdtempSync(join(tmpdir(), 'd1-'));
	const configPath = join(dir, 'wrangler.json');
	const d1 = { binding: 'DB', database_name: 'recipes-book', database_id: databaseId };
	writeFileSync(
		configPath,
		JSON.stringify({
			name: 'recipes-book',
			compatibility_date: '2026-12-01',
			d1_databases: [d1]
		})
	);
	try {
		const { env, dispose } = await getPlatformProxy<{ DB: D1Database }>({
			configPath,
			// The site's adapter adds `v3` by itself.
			persist: { path: resolve(statePath, 'v3') },
			remoteBindings: false
		});
		return { db: createDb(env.DB), binding: env.DB, close: dispose };
	} finally {
		rmSync(dir, { recursive: true });
	}
}
