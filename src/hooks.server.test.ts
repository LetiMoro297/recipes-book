import { expect, it, vi } from 'vitest';
import { accessDb, browser, site } from './lib/server/access/test-support.ts';

vi.mock(
	'cloudflare:workers',
	async () => (await import('./lib/server/access/test-support.ts')).site
);
vi.mock('./lib/server/db/site.ts', () => ({ getDb: () => site.db }));
const { handle } = await import('./hooks.server.ts');

const { addUser } = await accessDb();
/** The answer of the hook, the page's code and what it saw. */
const ask = async (id: string | null, session?: string, headers: Record<string, string> = {}) => {
	const event = { route: { id }, locals: {}, cookies: browser(session ? { session } : {}).cookies };
	const resolve = vi.fn(async () => new Response('page', { headers }));
	const response = await handle({ event, resolve } as never);
	return { response, resolve, locals: event.locals };
};

it('closes every route but the open ones, running no page code', async () => {
	for (const id of ['/', '/schedario', '/utenti', '/esci', '/foto/[section=section]/[id]', null])
		for (const session of [undefined, 'made-up']) {
			const { response, resolve } = await ask(id, session);
			expect(response.status, `${id}`).toBe(303);
			expect(response.headers.get('location')).toBe('/accesso');
			expect(response.headers.get('cache-control')).toBe('private, no-store');
			expect(resolve).not.toHaveBeenCalled();
		}
	for (const id of ['/accesso', '/accesso/google', '/invito/[token]']) {
		const { response, locals } = await ask(id);
		expect(response.status, id).toBe(200);
		expect(response.headers.get('cache-control')).toBe('private, no-store');
		expect(locals).toEqual({ user: undefined });
	}
});

it('lets a session in and tells the page who it is; an expired one stays out', async () => {
	const { response, locals } = await ask('/schedario', await addUser(1, 'owner@example.com'));
	expect(response.status).toBe(200);
	expect(locals).toMatchObject({ user: { id: 1, isOwner: true, canAdd: true } });
	const expired = await addUser(2, undefined, -1);
	expect((await ask('/schedario', expired)).response.status).toBe(303);
});

it('forbids shared caches, keeping only a wish to revalidate', async () => {
	const session = await addUser(1);
	for (const [wanted, sent] of [
		['no-cache', 'private, no-cache'],
		['public, max-age=60', 'private, no-store']
	]) {
		const { response } = await ask('/schedario', session, { 'Cache-Control': wanted });
		expect(response.headers.get('cache-control')).toBe(sent);
	}
});

it('sends the referrer and framing headers, keeping the policy of a page', async () => {
	const session = await addUser(1);
	for (const [id, cookie] of [
		['/schedario', undefined],
		['/accesso', undefined],
		['/schedario', session]
	] as const) {
		const { headers } = (await ask(id, cookie)).response;
		expect(headers.get('referrer-policy'), id).toBe('same-origin');
		expect(headers.get('content-security-policy'), id).toBe("frame-ancestors 'none'");
	}
	const policy = "default-src 'self'; frame-ancestors 'none'";
	const { response } = await ask('/schedario', session, { 'Content-Security-Policy': policy });
	expect(response.headers.get('content-security-policy')).toBe(policy);
});

it('turns a data request away itself, so that the answer keeps the headers', async () => {
	const event = {
		route: { id: '/schedario' },
		isDataRequest: true,
		locals: {},
		cookies: browser({}).cookies
	};
	const response = await handle({ event, resolve: vi.fn() } as never);
	expect(await response.json()).toEqual({ type: 'redirect', status: 303, location: '/accesso' });
	expect(Object.fromEntries(response.headers)).toMatchObject({
		'cache-control': 'private, no-store',
		'content-security-policy': "frame-ancestors 'none'",
		'referrer-policy': 'same-origin'
	});
});
