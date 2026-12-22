// See https://svelte.dev/docs/kit/types#app.d.ts
declare namespace App {}

/** The Worker's bindings, declared in `cloudflare.config.ts`. */
declare module 'cloudflare:workers' {
	export const env: { DB: import('@cloudflare/workers-types').D1Database };
}
