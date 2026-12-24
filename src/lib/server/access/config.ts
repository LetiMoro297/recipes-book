import { env } from 'cloudflare:workers';

export type AccessConfig = { clientId: string; clientSecret: string; ownerEmail: string };

/** The configuration of the access, or `undefined` when any of it is missing: then nobody can sign in. */
export function accessConfig(): AccessConfig | undefined {
	const clientId = env.GOOGLE_CLIENT_ID?.trim();
	const clientSecret = env.GOOGLE_CLIENT_SECRET?.trim();
	const ownerEmail = env.OWNER_EMAIL?.trim();
	return clientId && clientSecret && ownerEmail
		? { clientId, clientSecret, ownerEmail }
		: undefined;
}

export const isOwner = (email: string) =>
	email.toLowerCase() === accessConfig()?.ownerEmail.toLowerCase();
