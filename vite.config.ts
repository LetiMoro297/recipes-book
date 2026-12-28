import './src/lib/server/db/tools-env.ts';
import adapter from '@sveltejs/adapter-cloudflare';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vitest/config';
import { defaultStatePath } from './src/lib/server/db/local-state.ts';

// The address registered with Google (`http://localhost:3000`): a taken port stops the server.
const address = { port: 3000, strictPort: true };

export default defineConfig({
	server: address,
	preview: address,
	plugins: [
		sveltekit({
			// Unit tests open their own databases: with the adapter, Vitest would start the default one.
			adapter: process.env.VITEST
				? undefined
				: adapter({ persistState: { path: defaultStatePath() }, remoteBindings: false })
		})
	],
	test: {
		environment: 'node',
		include: ['src/**/*.test.ts'],
		globalSetup: './src/lib/server/db/temp-dir.ts',
		exclude: ['.worktrees/**', '**/node_modules/**']
	}
});
