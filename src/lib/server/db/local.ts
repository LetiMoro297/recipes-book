import './tools-env.ts';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import type { D1Database } from '@cloudflare/workers-types';
import { getPlatformProxy, type GetPlatformProxyOptions } from 'wrangler';
import { createDb } from './index.ts';
import { databaseId, defaultStatePath } from './local-state.ts';

/** `close` must be called at the end. */
async function openD1(binding: { remote?: true }, options: GetPlatformProxyOptions) {
	// Wrangler reads its configuration only from a file.
	const dir = mkdtempSync(join(tmpdir(), 'd1-'));
	const configPath = join(dir, 'wrangler.json');
	const d1 = { binding: 'DB', database_name: 'recipes-book', database_id: databaseId, ...binding };
	writeFileSync(
		configPath,
		JSON.stringify({
			name: 'recipes-book',
			compatibility_date: '2026-12-01',
			d1_databases: [d1]
		})
	);
	try {
		const { env, dispose } = await getPlatformProxy<{ DB: D1Database }>({ ...options, configPath });
		return { db: createDb(env.DB), binding: env.DB, close: dispose };
	} finally {
		rmSync(dir, { recursive: true });
	}
}

/** Opens the local D1 of commands and tests, creating its folder if needed. */
export const openLocalDb = (statePath = defaultStatePath()) =>
	openD1(
		{},
		{
			// The site's adapter adds `v3` by itself.
			persist: { path: resolve(statePath, 'v3') },
			remoteBindings: false
		}
	);

/**
 * Opens the online D1 of `D1_DATABASE_ID`, production or staging, with the Cloudflare account and token of the
 * environment. For the deploy, the backup and the staging workflow (which can delete every table) only.
 */
export const openOnlineDb = () =>
	openD1({ remote: true }, { persist: false, remoteBindings: true });
