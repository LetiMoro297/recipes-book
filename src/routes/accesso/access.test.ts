import { render } from 'svelte/server';
import { expect, it, vi } from 'vitest';
import { accessDb, browser, event, outcome, site } from '../../lib/server/access/test-support.ts';

vi.mock(
	'cloudflare:workers',
	async () => (await import('../../lib/server/access/test-support.ts')).site
);
vi.mock('../../lib/server/db/site.ts', () => ({ getDb: () => site.db }));
const { load, actions } = await import('./+page.server.ts');
const { GET } = await import('./google/+server.ts');
const { POST: signOut } = await import('../esci/+server.ts');
const invitePage = await import('../invito/[token]/+page.server.ts');
const { default: Page } = await import('./+page.svelte');
const { default: InvitePage } = await import('../invito/[token]/+page.svelte');

const { query, addUser, addInvite } = await accessDb();
const counts = async () =>
	(await query('select (select count(*) from user) u, (select count(*) from session) s'))[0];
const invites = async () => (await query('select recipient from invite')).map((r) => r.recipient);

type Account = { sub: string; email: string; name?: string; given_name?: string };
const page = async (query = '') => {
	const data = (await outcome(() => load(event(`/accesso${query}`, {})))) as never;
	return render(Page, { props: { data } });
};

/** Posts the form of the sign-in page, or of an invite page: Google's address. */
async function start(cookies: unknown, invite?: string) {
	const result = await outcome(() =>
		invite === undefined
			? actions.default(event('/accesso', { cookies }))
			: invitePage.actions.default(
					event(`/invito/${invite}`, { cookies, params: { token: invite } })
				)
	);
	expect(result.status).toBe(303);
	return new URL(result.location as string);
}

/** Google's answer for `account` to the sign-in started at `url`. */
const google = (url: URL, account: Account, wrong: object = {}) => {
	const claims = {
		iss: 'https://accounts.google.com',
		aud: 'client',
		exp: Date.now() / 1000 + 60,
		nonce: url.searchParams.get('nonce'),
		email_verified: true,
		name: 'Nome',
		...account,
		...wrong
	};
	const payload = new TextEncoder()
		.encode(JSON.stringify(claims))
		.toBase64({ alphabet: 'base64url' });
	return Response.json({ id_token: `h.${payload}.s` });
};

const comeBack = (cookies: unknown, query: Record<string, string>) =>
	outcome(() => GET(event(`/accesso/google?${new URLSearchParams(query)}`, { cookies })));

/** The whole sign-in of an account: where the browser ends, and its cookies. */
async function signIn(
	account: Account,
	{ invite, wrong }: { invite?: string; wrong?: object } = {}
) {
	const { cookies, jar } = browser();
	const url = await start(cookies, invite);
	vi.stubGlobal('fetch', async () => google(url, account, wrong));
	const { location } = await comeBack(cookies, {
		state: url.searchParams.get('state')!,
		code: 'c'
	});
	return { location, jar };
}
const guest = { sub: 'new', email: 'zia@example.com', name: 'Zia' };
const noInvite = '/accesso?errore=invito';
const failed = '/accesso?errore=google';

it('shows the sign-in page', async () => {
	const { head, body } = await page();
	expect(head).toContain('<title>Accedi – Ricettario collaborativo</title>');
	expect(body.match(/<h1[^>]*>[^<]*/g)).toEqual(['<h1>Accedi']);
	expect(body).toMatch(/<form method="post"><button[^>]*>Accedi con Google<\/button>/);
	expect(body).not.toContain('role="alert"');
});

it('shows the text of a known code and ignores the others', async () => {
	for (const [code, text] of [
		['google', 'Accesso non riuscito. Riprova.'],
		['invito', 'Per entrare serve un invito: chiedilo a chi gestisce il sito.'],
		['bloccato', 'Il tuo accesso è stato bloccato.']
	])
		expect((await page(`?errore=${code}`)).body).toContain(text);
	for (const code of ['ciao', 'constructor', '<b>'])
		expect((await page(`?errore=${encodeURIComponent(code)}`)).body).not.toMatch(
			/role="alert"|ciao|constructor|<b>/
		);
});

it('sends a signed-in user home, from the invite page too', async () => {
	const locals = { user: { id: 1, isOwner: false } };
	const home = { status: 303, location: '/' };
	expect(await outcome(() => load(event('/accesso', { locals })))).toMatchObject(home);
	const invite = event('/invito/x', { locals, params: { token: 'x' } });
	expect(await outcome(() => invitePage.load(invite))).toMatchObject(home);
});

it('without the configuration has the message, no button, and signs nobody in', async () => {
	await addInvite('ok');
	for (const name of ['GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET', 'OWNER_EMAIL']) {
		const value = site.env[name];
		site.env[name] = '';
		const { body } = await page();
		expect(body).toContain("L'accesso non è ancora configurato.");
		expect(body).not.toContain('<button');
		const { cookies } = browser();
		expect(await actions.default(event('/accesso', { cookies }))).toMatchObject({ status: 503 });
		expect(await comeBack(cookies, { state: 's', code: 'c' })).toMatchObject({ location: failed });
		site.env[name] = value;
	}
});

it('starts the sign-in with fresh values, in a cookie of 10 minutes', async () => {
	const { cookies, options } = browser();
	const [first, second] = [await start(cookies), await start(cookies)];
	expect(first.origin + first.pathname).toBe('https://accounts.google.com/o/oauth2/v2/auth');
	expect(first.searchParams.get('redirect_uri')).toBe('http://localhost:3000/accesso/google');
	for (const name of ['state', 'nonce']) {
		expect(first.searchParams.get(name)).toMatch(/^[\w-]{43}$/);
		expect(first.searchParams.get(name)).not.toBe(second.searchParams.get(name));
	}
	expect(options.get('google')).toEqual({ path: '/accesso/google', maxAge: 600 });
});

it('refuses a wrong return without calling Google, and a second use of the same one', async () => {
	const fetch = vi.fn();
	vi.stubGlobal('fetch', fetch);
	const { cookies } = browser();
	for (const wrong of ['state=other&code=c', 'code=c', 'error=access_denied']) {
		const state = (await start(cookies)).searchParams.get('state')!;
		const query = Object.fromEntries(new URLSearchParams(wrong));
		// Google sends the right state with its errors.
		if (query.error) query.state = state;
		expect(await comeBack(cookies, query)).toMatchObject({ status: 303, location: failed });
		// The cookie is gone: the right state is no longer accepted.
		expect(await comeBack(cookies, { state, code: 'c' })).toMatchObject({ location: failed });
	}
	expect(await comeBack(browser().cookies, { state: 's', code: 'c' })).toMatchObject({
		location: failed
	});
	expect(await comeBack(browser({ google: 'x' }).cookies, { state: 's', code: 'c' })).toMatchObject(
		{ location: failed }
	);
	expect(fetch).not.toHaveBeenCalled();
	expect(await counts()).toEqual({ u: 0, s: 0 });
});

it('refuses a code Google refuses and a wrong identity, also with a valid invite', async () => {
	await addInvite('ok');
	const { cookies } = browser();
	const state = (await start(cookies)).searchParams.get('state')!;
	vi.stubGlobal('fetch', async () => new Response('{}', { status: 400 }));
	expect(await comeBack(cookies, { state, code: 'c' })).toMatchObject({ location: failed });
	for (const wrong of [
		{ iss: 'x' },
		{ aud: 'x' },
		{ exp: 1 },
		{ nonce: 'x' },
		{ email_verified: false }
	])
		expect((await signIn(guest, { invite: 'ok', wrong })).location).toBe(failed);
	expect(await counts()).toEqual({ u: 0, s: 0 });
	expect(await invites()).toEqual(['ok']);
});

it('signs in a registered user by Google id, updating name and email', async () => {
	await addUser(1);
	const { location, jar } = await signIn({ sub: 'g1', email: 'nuova@example.com', name: 'Nuovo' });
	expect(location).toBe('/');
	expect(jar.get('session')).toBeTruthy();
	expect(await query('select id, email, name from user')).toEqual([
		{ id: 1, email: 'nuova@example.com', name: 'Nuovo' }
	]);
	expect(await counts()).toEqual({ u: 1, s: 2 });
});

it('registers the owner at the first sign-in, ignoring case, also twice at once', async () => {
	const owner = { sub: 'o', email: 'owner@example.com' };
	expect((await signIn(owner)).location).toBe('/');
	expect((await signIn(owner)).location).toBe('/');
	expect(await counts()).toEqual({ u: 1, s: 2 });
});

it('stores the given name at every sign-in: owner, invited and returning user', async () => {
	await addInvite('ok');
	const owner = { sub: 'o', email: 'owner@example.com' };
	const stored = () => query('select given_name from user order by id');
	await signIn({ ...owner, given_name: 'Capo' });
	await signIn({ ...guest, given_name: 'Zia Pia' }, { invite: 'ok' });
	expect(await stored()).toEqual([{ given_name: 'Capo' }, { given_name: 'Zia Pia' }]);
	await signIn({ ...owner, given_name: 'Nuovo' });
	await signIn(guest);
	expect(await stored()).toEqual([{ given_name: 'Nuovo' }, { given_name: null }]);
});

it('refuses an unknown account without an invite, also with the email of a user', async () => {
	await addUser(1);
	for (const account of [guest, { sub: 'other', email: 'u1@example.com' }]) {
		const { location, jar } = await signIn(account);
		expect(location).toBe(noInvite);
		expect(jar.has('session')).toBe(false);
	}
	expect(await counts()).toEqual({ u: 1, s: 1 });
});

it('registers an unknown account through a valid invite, which is used up', async () => {
	await addInvite('ok');
	const { location, jar } = await signIn(guest, { invite: 'ok' });
	expect(location).toBe('/');
	expect(jar.get('session')).toBeTruthy();
	expect(await query('select google_id, email, name, blocked_at, level from user')).toEqual([
		{ google_id: 'new', email: 'zia@example.com', name: 'Zia', blocked_at: null, level: 'add' }
	]);
	expect(await invites()).toEqual([]);
	expect((await signIn({ ...guest, sub: 'second' }, { invite: 'ok' })).location).toBe(noInvite);
	expect((await signIn(guest)).location).toBe('/');
	expect(await counts()).toEqual({ u: 1, s: 2 });
});

it('lets in exactly one of two people who use the same invite at the same time', async () => {
	await addInvite('ok');
	const people = await Promise.all(
		['a', 'b'].map(async (sub) => {
			const { cookies } = browser();
			return { sub, cookies, url: await start(cookies, 'ok') };
		})
	);
	const byCode: Record<string, Response> = Object.fromEntries(
		people.map(({ sub, url }) => [sub, google(url, { sub, email: `${sub}@example.com` })])
	);
	vi.stubGlobal(
		'fetch',
		async (_: string, init: { body: URLSearchParams }) => byCode[init.body.get('code')!]
	);
	const ends = await Promise.all(
		people.map(({ sub, cookies, url }) =>
			comeBack(cookies, { state: url.searchParams.get('state')!, code: sub })
		)
	);
	expect(ends.map((r) => r.location).sort()).toEqual(['/', noInvite]);
	expect(await counts()).toEqual({ u: 1, s: 1 });
});

it('refuses an expired, a revoked and an endless invite', async () => {
	await addInvite('old', -1);
	await addInvite('revoked');
	const { cookies } = browser();
	const url = await start(cookies, 'revoked');
	await query("delete from invite where recipient = 'revoked'");
	vi.stubGlobal('fetch', async () => google(url, guest));
	const back = { state: url.searchParams.get('state')!, code: 'c' };
	expect(await comeBack(cookies, back)).toMatchObject({ location: noInvite });
	for (const invite of ['old', 'x'.repeat(9000)])
		expect((await signIn(guest, { invite })).location).toBe(noInvite);
	expect(await counts()).toEqual({ u: 0, s: 0 });
});

it('signs in a registered user and the owner without using up the invite', async () => {
	await addUser(1);
	await addInvite('ok');
	expect((await signIn({ sub: 'g1', email: 'a@b.it' }, { invite: 'ok' })).location).toBe('/');
	expect((await signIn({ sub: 'o', email: 'owner@example.com' }, { invite: 'ok' })).location).toBe(
		'/'
	);
	expect(await invites()).toEqual(['ok']);
	expect((await counts()).u).toBe(2);
});

it('refuses a blocked user, with and without an invite, which stays valid', async () => {
	await addUser(1);
	await addInvite('ok');
	await query('update user set blocked_at = 1');
	for (const invite of [undefined, 'ok']) {
		const { location, jar } = await signIn({ sub: 'g1', email: 'a@b.it' }, { invite });
		expect(location).toBe('/accesso?errore=bloccato');
		expect(jar.has('session')).toBe(false);
	}
	expect(await counts()).toEqual({ u: 1, s: 1 });
	expect(await invites()).toEqual(['ok']);
});

it('lets the owner in also when marked as blocked', async () => {
	const owner = { sub: 'o', email: 'owner@example.com' };
	await signIn(owner);
	await query('update user set blocked_at = 1');
	const { location, jar } = await signIn(owner);
	expect(location).toBe('/');
	expect(jar.has('session')).toBe(true);
});

it('logs the registration and the later sign-in, and no refused one', async () => {
	await addInvite('ok');
	const { jar } = await signIn(guest, { invite: 'ok' });
	await outcome(() =>
		signOut(event('/esci', { cookies: browser(Object.fromEntries(jar)).cookies }))
	);
	await signIn(guest);
	const [{ id }] = await query('select id from user');
	const log = () => query('select action, user_id from activity');
	const entry = { action: 'sign_in', user_id: id };
	expect(await log()).toEqual([entry, entry]);
	await query('update user set blocked_at = 1');
	await signIn(guest);
	await signIn({ sub: 'other', email: 'other@example.com' });
	expect(await log()).toEqual([entry, entry]);
});

it('signs out', async () => {
	const session = await addUser(1);
	const { cookies, jar } = browser({ session });
	expect(await outcome(() => signOut(event('/esci', { cookies })))).toMatchObject({
		status: 303,
		location: '/accesso'
	});
	expect(jar.has('session')).toBe(false);
	expect(await counts()).toEqual({ u: 1, s: 0 });
});

it('shows the invite page of a valid invite each time, and only a message for any other', async () => {
	await addInvite('ok');
	await addInvite('old', -1);
	const show = async (token: string) => {
		const data = (await outcome(() =>
			invitePage.load(event(`/invito/${token}`, { params: { token } }))
		)) as never;
		return render(InvitePage, { props: { data } as never }).body;
	};
	for (let i = 0; i < 3; i++) {
		const body = await show('ok');
		expect(body).toMatch(/<form method="post"><button[^>]*>Accedi con Google</);
		expect(body).not.toContain('non è più valido');
	}
	expect(await invites()).toEqual(['ok', 'old']);
	for (const token of ['old', 'made-up']) {
		const body = await show(token);
		expect(body).toContain('Questo invito non è più valido: chiedine uno nuovo.');
		expect(body).not.toContain('<button');
	}
});
