import type { AccessConfig } from './config.ts';

/** The Google account of who is signing in. */
export type Identity = { googleId: string; email: string; name: string; givenName?: string };

/** Google's page where the user chooses the account. */
export const authorizationUrl = (
	{ clientId }: AccessConfig,
	{ redirectUri, state, nonce }: { redirectUri: string; state: string; nonce: string }
) =>
	`https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams({
		response_type: 'code',
		client_id: clientId,
		scope: 'openid email profile',
		redirect_uri: redirectUri,
		state,
		nonce
	})}`;

/** Exchanges the code of the return from Google for the identity; `undefined` when anything is wrong with it. */
export async function readIdentity(
	{ clientId, clientSecret }: AccessConfig,
	{ code, redirectUri, nonce }: { code: string; redirectUri: string; nonce: string }
): Promise<Identity | undefined> {
	try {
		const response = await fetch('https://oauth2.googleapis.com/token', {
			method: 'POST',
			body: new URLSearchParams({
				grant_type: 'authorization_code',
				code,
				client_id: clientId,
				client_secret: clientSecret,
				redirect_uri: redirectUri
			}),
			signal: AbortSignal.timeout(10_000)
		});
		if (!response.ok) return undefined;
		const { id_token } = (await response.json()) as { id_token: string };
		// Straight from Google over HTTPS: its guide lets us skip the signature.
		const payload = Uint8Array.fromBase64(id_token.split('.')[1], { alphabet: 'base64url' });
		const claims = JSON.parse(new TextDecoder().decode(payload)) as Record<string, unknown>;
		const { iss, aud, exp, sub, email, name, given_name } = claims;
		const valid =
			(iss === 'https://accounts.google.com' || iss === 'accounts.google.com') &&
			aud === clientId &&
			typeof exp === 'number' &&
			exp * 1000 > Date.now() &&
			claims.nonce === nonce &&
			claims.email_verified === true;
		if (!valid || typeof sub !== 'string' || !sub || typeof email !== 'string') return undefined;
		return {
			googleId: sub,
			email,
			name: typeof name === 'string' && name ? name : email,
			givenName: typeof given_name === 'string' && given_name ? given_name : undefined
		};
	} catch {
		// Google unreachable, or an answer that is not what it should be.
		return undefined;
	}
}
