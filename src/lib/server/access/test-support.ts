import type { Cookies, RequestEvent } from '@sveltejs/kit';
import { beforeEach, vi } from 'vitest';
import { rows, testDb } from '../content/test-support.ts';
import { hashToken } from './tokens.ts';

/**
 * What the site's modules see in a test of the access: a local D1 and a configuration. The test file mocks them with
 * `vi.mock('cloudflare:workers', ...)` and `vi.mock('.../db/site.ts', ...)`, both returning parts of `site`.
 */
export const site = { env: {} as Record<string, string | undefined>, db: undefined as unknown };

export const config = {
	GOOGLE_CLIENT_ID: 'client',
	GOOGLE_CLIENT_SECRET: 'secret',
	OWNER_EMAIL: 'Owner@example.com'
};

export async function accessDb() {
	const { db, binding } = await testDb();
	site.db = db;
	beforeEach(async () => {
		Object.assign(site.env, config);
		vi.unstubAllGlobals();
		for (const table of ['activity', 'session', 'user', 'invite'])
			await rows(db, `delete from ${table}`);
	});
	const query = (text: string) => rows(db, text);
	/** A user with a session: the value of its cookie. */
	const addUser = async (id: number, email = `u${id}@example.com`, expiresIn = 3600) => {
		await query(
			`insert into user (id, google_id, email, name, created_at) values (${id}, 'g${id}', '${email}', 'U${id}', 1)`
		);
		const expiresAt = Math.floor(Date.now() / 1000) + expiresIn;
		await query(
			`insert into session values ('${await hashToken(`token${id}`)}', ${id}, ${expiresAt})`
		);
		return `token${id}`;
	};
	/** An invite with this token. */
	const addInvite = async (token: string, expiresIn = 3600) => {
		const expiresAt = Math.floor(Date.now() / 1000) + expiresIn;
		await query(
			`insert into invite (token_hash, recipient, expires_at) values ('${await hashToken(token)}', '${token}', ${expiresAt})`
		);
	};
	return { db, binding, query, addUser, addInvite };
}

/** A browser: cookies kept from one request to the next, with the options they were set with. */
export function browser(cookies: Record<string, string> = {}) {
	const jar = new Map(Object.entries(cookies));
	const options = new Map<string, unknown>();
	return {
		jar,
		options,
		cookies: {
			get: (name: string) => jar.get(name),
			set: (name: string, value: string, opts: unknown) => {
				jar.set(name, value);
				options.set(name, opts);
			},
			delete: (name: string) => jar.delete(name)
		} as unknown as Cookies
	};
}

/** The event of a request, for a load, an action or an endpoint. */
export const event = (
	url: string,
	{
		form,
		...rest
	}: { form?: Record<string, string> } & Partial<Record<keyof RequestEvent, unknown>>
) =>
	({
		url: new URL(url, 'http://localhost:3000'),
		locals: {},
		params: {},
		cookies: browser().cookies,
		request: new Request('http://localhost:3000', {
			method: 'POST',
			body: new URLSearchParams(form)
		}),
		...rest
	}) as never;

/** What a handler returned, or the redirect or error it threw. */
export const outcome = async (run: () => unknown) => {
	try {
		return (await run()) as Record<string, unknown>;
	} catch (thrown) {
		return thrown as Record<string, unknown>;
	}
};
