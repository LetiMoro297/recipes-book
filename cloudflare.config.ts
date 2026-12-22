import { bindings, defineConfig } from '@cloudflare/config/public';
import { databaseId } from './src/lib/server/db/local-state.ts';

export default defineConfig({
	worker: {
		name: 'recipes-book',
		compatibilityDate: '2026-12-01',
		env: { DB: bindings.d1({ name: 'recipes-book', id: databaseId }) }
	}
});
