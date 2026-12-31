import './src/lib/server/db/tools-env.ts';
import adapter from '@sveltejs/adapter-cloudflare';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vitest/config';
import { defaultStatePath } from './src/lib/server/db/local-state.ts';

// The address registered with Google (`http://localhost:3000`): a taken port stops the server.
const address = { port: 3000, strictPort: true };

export default defineConfig(({ command, isPreview }) => ({
	server: address,
	preview: address,
	plugins: [
		sveltekit({
			// What pages may load: only the site's own resources. `frame-ancestors` is also in the hook.
			csp: {
				mode: 'auto',
				directives: {
					'default-src': ['self'],
					'script-src': ['self'],
					'style-src': ['self'],
					// The `style:` attributes of the server-rendered pages.
					'style-src-attr': ['unsafe-inline'],
					// `blob:`: a photo chosen in the browser, before it is sent.
					'img-src': ['self', 'blob:'],
					'object-src': ['none'],
					'base-uri': ['none'],
					'frame-ancestors': ['none'],
					// Dev server only: Vite's client waits for a restart in a `blob:` worker, then reloads.
					...(command === 'serve' && !isPreview && { 'worker-src': ['self', 'blob:'] })
				}
			},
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
		exclude: ['.worktrees/**', '.claude/worktrees/**', '**/node_modules/**']
	}
}));
