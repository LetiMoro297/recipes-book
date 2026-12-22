import { bindings, defineConfig } from '@cloudflare/config/public';
import { databaseId } from './src/lib/server/db/local-state.ts';

export default defineConfig({
	worker: {
		name: 'recipes-book',
		compatibilityDate: '2026-12-01',
		env: {
			DB: bindings.d1({ name: 'recipes-book', id: databaseId }),
			// From the environment or `.env` (see `.env.example`).
			GOOGLE_CLIENT_ID: bindings.secret(),
			GOOGLE_CLIENT_SECRET: bindings.secret(),
			OWNER_EMAIL: bindings.secret()
		}
	}
});
