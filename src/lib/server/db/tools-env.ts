import { mkdirSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { isSharedDevice } from './device.ts';

/**
 * Turns the telemetry of Cloudflare's tools off and, on a shared device, keeps their files and Playwright's inside
 * the repository. Must be the first import of `vite.config.ts` and of every script that opens D1: the tools read
 * these variables.
 */

Object.assign(process.env, {
	WRANGLER_SEND_METRICS: 'false',
	CLOUDFLARE_CF_FETCH_ENABLED: 'false'
});

if (isSharedDevice()) {
	// Wrangler prefers this folder to `XDG_CONFIG_HOME` when it exists.
	const homeFolder = join(homedir(), '.wrangler');
	if (statSync(homeFolder, { throwIfNoEntry: false })?.isDirectory()) {
		throw new Error(
			`The folder ${homeFolder} exists: Cloudflare's tools would write there, outside the repository. Move it away and try again.`
		);
	}

	const config = resolve('.cache/cloudflare');
	const tmp = resolve('.cache/tmp');
	mkdirSync(tmp, { recursive: true });

	Object.assign(process.env, {
		XDG_CONFIG_HOME: config,
		WRANGLER_LOG_PATH: join(config, 'logs'),
		WRANGLER_REGISTRY_PATH: join(config, 'registry'),
		WRANGLER_CACHE_DIR: join(config, 'cache'),
		PLAYWRIGHT_BROWSERS_PATH: resolve('.cache/ms-playwright'),
		TMPDIR: tmp
	});
}
