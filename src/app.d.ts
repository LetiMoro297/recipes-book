// See https://svelte.dev/docs/kit/types#app.d.ts
declare namespace App {
	interface Locals {
		/** Who is asking: nobody on the open pages. */
		user?: {
			id: number;
			name: string;
			givenName: string | null;
			isOwner: boolean;
			canAdd: boolean;
			canEdit: boolean;
		};
	}
	interface PageData {
		/** Undefined for a visitor. */
		isOwner?: boolean;
		canAdd?: boolean;
		canEdit?: boolean;
	}
}

/** The Worker's bindings, declared in `cloudflare.config.ts`. */
declare module 'cloudflare:workers' {
	export const env: {
		DB: import('@cloudflare/workers-types').D1Database;
		GOOGLE_CLIENT_ID?: string;
		GOOGLE_CLIENT_SECRET?: string;
		OWNER_EMAIL?: string;
	};
}
