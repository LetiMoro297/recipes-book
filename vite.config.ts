import './src/lib/server/db/tools-env.ts';
import adapter from '@sveltejs/adapter-cloudflare';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vitest/config';
import { defaultStatePath } from './src/lib/server/db/local-state.ts';

export default defineConfig({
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
		exclude: ['.worktrees/**', '**/node_modules/**']
	}
});
