import { defineConfig } from '@playwright/test';

const port = 4179;

// Playwright is only a test runner here: no browser projects, no browser download.
export default defineConfig({
	testDir: 'e2e',
	use: { baseURL: `http://localhost:${port}` },
	// The production build, so the tests see what is shipped.
	webServer: {
		command: 'rm -f data/e2e.db* && npm run build && npm start',
		env: { PORT: String(port), DATABASE_PATH: 'data/e2e.db' },
		url: `http://localhost:${port}`,
		timeout: 120_000
	}
});
