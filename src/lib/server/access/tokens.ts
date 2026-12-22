const base64url = { alphabet: 'base64url', omitPadding: true } as const;

/** 32 random bytes in base64url. */
export const newToken = () => crypto.getRandomValues(new Uint8Array(32)).toBase64(base64url);

/** What the database holds of a token. A fast hash is enough: the tokens are random. */
export const hashToken = async (token: string) =>
	new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token))).toBase64(
		base64url
	);
