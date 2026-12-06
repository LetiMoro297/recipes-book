import { defineConfig, devices } from '@playwright/test';

const port = 4179;

export default defineConfig({
	testDir: 'e2e',
	use: { baseURL: `http://localhost:${port}` },
	projects: [
		{ name: 'chromium', use: devices['Desktop Chrome'] },
		{ name: 'webkit', use: devices['Desktop Safari'] }
	],
	// The production build: the service worker is only registered there.
	webServer: {
		command: 'rm -f data/e2e.db* && npm run build && npm start',
		env: { PORT: String(port), DATABASE_PATH: 'data/e2e.db' },
		url: `http://localhost:${port}`,
		timeout: 120_000
	}
});
