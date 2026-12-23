import { afterEach, expect, it, vi } from 'vitest';
import { authorizationUrl, readIdentity } from './google.ts';

const config = { clientId: 'client', clientSecret: 'secret', ownerEmail: 'owner@example.com' };
const redirectUri = 'http://localhost:3000/accesso/google';
const claims = {
	iss: 'https://accounts.google.com',
	aud: 'client',
	exp: Date.now() / 1000 + 60,
	nonce: 'n',
	email_verified: true,
	sub: '42',
	email: 'zia@example.com',
	name: 'Zia Niccolò 🍋'
};
/** Google answers with an ID token of these claims, or with this response. */
const answer = (body: object | Response) => {
	const token = new TextEncoder().encode(JSON.stringify(body)).toBase64({ alphabet: 'base64url' });
	const response =
		body instanceof Response ? body : Response.json({ id_token: `head.${token}.signature` });
	const fetch = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(async () => response);
	vi.stubGlobal('fetch', fetch);
	return fetch;
};
const read = () => readIdentity(config, { code: 'c', redirectUri, nonce: 'n' });
afterEach(() => vi.unstubAllGlobals());

it("builds Google's address", () => {
	const url = new URL(authorizationUrl(config, { redirectUri, state: 's', nonce: 'n' }));
	expect(url.origin + url.pathname).toBe('https://accounts.google.com/o/oauth2/v2/auth');
	expect(Object.fromEntries(url.searchParams)).toEqual({
		response_type: 'code',
		client_id: 'client',
		scope: 'openid email profile',
		redirect_uri: redirectUri,
		state: 's',
		nonce: 'n'
	});
});

it('exchanges the code for the identity', async () => {
	const fetch = answer(claims);
	expect(await read()).toEqual({ googleId: '42', email: claims.email, name: claims.name });
	const [url, init] = fetch.mock.calls[0];
	expect(url).toBe('https://oauth2.googleapis.com/token');
	expect(init.method).toBe('POST');
	expect(Object.fromEntries(init.body as URLSearchParams)).toEqual({
		grant_type: 'authorization_code',
		code: 'c',
		client_id: 'client',
		client_secret: 'secret',
		redirect_uri: redirectUri
	});
});

it('reads the given name when Google sends one', async () => {
	answer({ ...claims, given_name: 'Maria Grazia' });
	expect(await read()).toMatchObject({ givenName: 'Maria Grazia' });
	answer(claims);
	expect((await read())?.givenName).toBeUndefined();
});

it('accepts the other issuer name, and an account without a name', async () => {
	answer({ ...claims, iss: 'accounts.google.com', name: undefined });
	expect(await read()).toMatchObject({ name: claims.email });
});

it('refuses any wrong claim', async () => {
	for (const wrong of [
		{ iss: 'https://evil.example' },
		{ aud: 'another' },
		{ exp: Date.now() / 1000 - 1 },
		{ exp: undefined },
		{ nonce: 'another' },
		{ nonce: undefined },
		{ email_verified: false },
		{ email_verified: undefined },
		{ sub: undefined },
		{ email: undefined }
	]) {
		answer({ ...claims, ...wrong });
		expect(await read(), JSON.stringify(wrong)).toBeUndefined();
	}
});

it('refuses a code Google refuses, a strange answer and no answer', async () => {
	for (const response of [
		Response.json({ error: 'invalid_grant' }, { status: 400 }),
		Response.json({}),
		Response.json({ id_token: 'x' }),
		new Response('not json')
	]) {
		answer(response);
		expect(await read()).toBeUndefined();
	}
	vi.stubGlobal('fetch', () => Promise.reject(new Error('offline')));
	expect(await read()).toBeUndefined();
});
