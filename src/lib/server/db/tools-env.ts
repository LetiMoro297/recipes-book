import { mkdirSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';

/**
 * Keeps the files of Cloudflare's tools inside the repository, with telemetry off. Must be the first import of
 * `vite.config.ts` and of every script that opens D1: the tools read these variables.
 */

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
	WRANGLER_SEND_METRICS: 'false',
	CLOUDFLARE_CF_FETCH_ENABLED: 'false',
	TMPDIR: tmp
});
