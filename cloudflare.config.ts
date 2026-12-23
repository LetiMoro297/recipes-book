import { bindings, defineConfig } from '@cloudflare/config/public';
import { databaseId } from './src/lib/server/db/local-state.ts';

export default defineConfig({
	worker: {
		name: 'recipes-book',
		compatibilityDate: '2026-12-01',
		// Served on `<name>.<subdomain>.workers.dev` only, without a second address per version.
		workersDev: true,
		previewUrls: false,
		// Logs, where the CPU time of each request is read. Query strings carry the Google sign-in code.
		observability: { enabled: true, redactQueryString: true },
		env: {
			DB: bindings.d1({ name: 'recipes-book', id: databaseId }),
			// From the environment or `.env` (see `.env.example`).
			GOOGLE_CLIENT_ID: bindings.secret(),
			GOOGLE_CLIENT_SECRET: bindings.secret(),
			OWNER_EMAIL: bindings.secret()
		}
	}
});
