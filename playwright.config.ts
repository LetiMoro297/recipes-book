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

const browsers = ['chromium', 'webkit'] as const;
const viewports = [
	{ width: 360, height: 740 },
	{ width: 1280, height: 800 }
];

// GitHub's machines are slow: only there a failed browser test is retried, and every failed attempt traced.
const onGitHub = process.env.GITHUB_ACTIONS === 'true';

// `e2e` uses Playwright as a test runner only; the other projects drive a browser.
export default defineConfig({
	testDir: 'tests/e2e',
	globalSetup: './tests/e2e/global-setup.ts',
	// Importing `support` above chose the folder of the run's temporary files.
	globalTeardown: './tests/e2e/global-teardown.ts',
	// One server at a time: previews that start together pick the same debug port, and all but one answer 500.
	workers: 1,
	use: { baseURL: `http://localhost:${port}` },
	projects: [
		{
			name: 'e2e',
			testIgnore: 'browser/**',
			// Only here: a browser with no cookie of its own must be signed out.
			use: { extraHTTPHeaders: { Cookie: `session=${process.env.E2E_SESSION}` } }
		},
		...browsers.flatMap((browserName) =>
			viewports.map((viewport) => ({
				name: `${browserName}-${viewport.width}`,
				testDir: 'tests/e2e/browser',
				retries: onGitHub ? 2 : 0,
				use: {
					trace: onGitHub ? ('retain-on-failure' as const) : ('off' as const),
					browserName,
					viewport,
					// The full build: on macOS the GPU process of the headless shell crashes, and takes the browser with it.
					channel: browserName === 'chromium' ? 'chromium' : undefined
				}
			}))
		)
	],
	// The production build, so the tests see what is shipped.
	webServer: {
		// `--bypass-lock`: Vite allows one preview per project, the tests start others (see `start`).
		command: `rm -rf data/e2e-d1 && npm run build && npm run data:update && npx vite preview --host 127.0.0.1 --port ${port} --strictPort --bypass-lock`,
		env: {
			D1_STATE_PATH: 'data/e2e-d1',
			CONTENT_PATH: 'tests/fixtures/content',
			PHOTOS_PATH: 'tests/fixtures/content/photos'
		},
		url: `http://localhost:${port}`,
		timeout: 120_000
	}
});
