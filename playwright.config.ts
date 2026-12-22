import { defineConfig } from '@playwright/test';
import { freePort } from './e2e/support';

// The config is loaded by the main process and again by every worker: the port is
// picked only by the first one, the workers inherit it through the environment.
process.env.E2E_PORT ??= String(await freePort());
const port = process.env.E2E_PORT;

// Playwright is only a test runner here: no browser projects, no browser download.
export default defineConfig({
	testDir: 'e2e',
	// One server at a time: previews that start together pick the same debug port, and all but one answer 500.
	workers: 1,
	use: { baseURL: `http://localhost:${port}` },
	// The production build, so the tests see what is shipped.
	webServer: {
		// `--bypass-lock`: Vite allows one preview per project, the tests start others (see `start`).
		command: 'rm -rf data/e2e-d1 && npm run build && npm start -- --bypass-lock',
		env: { PORT: port, D1_STATE_PATH: 'data/e2e-d1' },
		url: `http://localhost:${port}`,
		timeout: 120_000
	}
});
