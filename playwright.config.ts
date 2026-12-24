import { randomUUID } from 'node:crypto';
import { defineConfig } from '@playwright/test';
import { freePort, ownerEmail } from './tests/e2e/support';

// The config is loaded by the main process and again by every worker: the port is
// picked only by the first one, the workers inherit it through the environment.
process.env.E2E_PORT ??= String(await freePort());
const port = process.env.E2E_PORT;
// The session of the shared server: `tests/e2e/global-setup.ts` puts it in its database.
process.env.E2E_SESSION ??= randomUUID();

// Fake values, over those of a real `.env`: the environment wins. The servers the tests start inherit them.
Object.assign(process.env, {
	GOOGLE_CLIENT_ID: 'e2e-client-id',
	GOOGLE_CLIENT_SECRET: 'e2e-client-secret',
	OWNER_EMAIL: ownerEmail
});

// Playwright is only a test runner here: no browser projects, no browser download.
export default defineConfig({
	testDir: 'tests/e2e',
	globalSetup: './tests/e2e/global-setup.ts',
	// One server at a time: previews that start together pick the same debug port, and all but one answer 500.
	workers: 1,
	use: {
		baseURL: `http://localhost:${port}`,
		extraHTTPHeaders: { Cookie: `session=${process.env.E2E_SESSION}` }
	},
	// The production build, so the tests see what is shipped.
	webServer: {
		// `--bypass-lock`: Vite allows one preview per project, the tests start others (see `start`).
		command: `rm -rf data/e2e-d1 && npm run build && npm run data:update && npx vite preview --host 127.0.0.1 --port ${port} --strictPort --bypass-lock`,
		env: { D1_STATE_PATH: 'data/e2e-d1' },
		url: `http://localhost:${port}`,
		timeout: 120_000
	}
});
