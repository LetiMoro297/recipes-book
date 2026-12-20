import { defineConfig } from '@playwright/test';
import { freePort } from './e2e/support';

// The config is loaded by the main process and again by every worker: the port is
// picked only by the first one, the workers inherit it through the environment.
process.env.E2E_PORT ??= String(await freePort());
const port = process.env.E2E_PORT;

// Playwright is only a test runner here: no browser projects, no browser download.
export default defineConfig({
	testDir: 'e2e',
	use: { baseURL: `http://localhost:${port}` },
	// The production build, so the tests see what is shipped.
	webServer: {
		command: 'rm -f data/e2e.db* && npm run build && npm start',
		env: { PORT: port, DATABASE_PATH: 'data/e2e.db', PHOTOS_INBOX_PATH: 'data/e2e-photos' },
		url: `http://localhost:${port}`,
		timeout: 120_000
	}
});
