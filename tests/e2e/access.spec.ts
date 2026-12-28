import { expect, test } from '@playwright/test';
import { content, ownerEmail, query, serve, signIn } from './support.ts';

test.describe('access', () => {
	let site: Awaited<ReturnType<typeof serve>>;

	test.beforeAll(async () => {
		site = await serve(content({ 'pasta-aglio-olio': 'Pasta aglio e olio' }, { aglio: 'Aglio' }), [
			'recipes/pasta-aglio-olio.webp'
		]);
	});
	test.afterAll(() => site.stop());

	const visit = (path: string) => site.get(path, '');
	const post = (path: string, form: Record<string, string>, Cookie = '') =>
		fetch(`${site.url}${path}`, {
			method: 'POST',
			headers: { Origin: site.url, Accept: 'text/html', Cookie },
			body: new URLSearchParams(form),
			redirect: 'manual'
		});
	const stored = () =>
		query(
			site.statePath,
			`select 'recipe' as kind, id from recipe union all select 'ingredient', id from ingredient
			union all select 'invite', id from invite union all select 'session', token_hash from session`
		);

	test('every page, photo and unknown path leads a visitor to the sign-in', async () => {
		for (const path of [
			'/',
			'/schedario',
			'/ingredienti',
			'/ricette/pasta-aglio-olio',
			'/ingredienti/aglio',
			'/aggiungi',
			'/utenti',
			'/foto/ricette/pasta-aglio-olio',
			'/no-such-page',
			'/%ff'
		]) {
			const response = await visit(path);
			expect(response.status, path).toBe(303);
			expect(response.headers.get('location'), path).toBe('/accesso');
			expect(response.headers.get('cache-control'), path).toBe('private, no-store');
			expect(await response.text(), path).not.toMatch(/aglio/i);
		}
		expect((await site.get('/schedario', 'session=made-up')).status).toBe(303);
		expect((await site.get('/schedario')).status).toBe(200);
	});

	test('pages limit what they load; no answer can be framed or passes its address on', async () => {
		const policy = async (path: string, as?: string) => {
			const response = await site.get(path, as);
			expect(response.headers.get('referrer-policy'), path).toBe('same-origin');
			const header = response.headers.get('content-security-policy')!;
			expect(header, path).toContain("frame-ancestors 'none'");
			return { header, response };
		};
		for (const [path, as] of [['/accesso', ''], ['/'], ['/no-such-page']] as const) {
			const { header, response } = await policy(path, as);
			const nonce = header.match(/script-src 'self' 'nonce-([^']+)'/)![1];
			for (const directive of [
				"default-src 'self'",
				"style-src 'self'",
				"style-src-attr 'unsafe-inline'",
				"img-src 'self' blob:",
				"object-src 'none'",
				"base-uri 'none'"
			])
				expect(header.split('; '), path).toContain(directive);
			expect(header, path).not.toContain('form-action');
			// Only the dev server has it.
			expect(header, path).not.toContain('worker-src');
			expect(await response.text(), path).toContain(`<script nonce="${nonce}">`);
			expect((await policy(path, as)).header, path).not.toContain(nonce);
		}
		// Answers that are not pages: a photo, a redirect. The invite link is a page like the others.
		await policy('/foto/ricette/pasta-aglio-olio');
		await policy('/schedario', '');
		await policy('/invito/made-up', '');
	});

	test('the data of a page is a redirect to the sign-in', async () => {
		const response = await visit('/schedario/__data.json');
		expect(await response.json()).toMatchObject({ type: 'redirect', location: '/accesso' });
		expect(response.headers.get('referrer-policy')).toBe('same-origin');
		expect(response.headers.get('content-security-policy')).toBe("frame-ancestors 'none'");
	});

	test('a posted form leads to the sign-in and changes nothing', async () => {
		const before = await stored();
		for (const [path, form] of [
			['/utenti', {}],
			['/utenti?/create', { recipient: 'Zia' }],
			['/aggiungi/ricetta/riepilogo?/save', { draft: '{}' }],
			['/esci', {}]
		] as const) {
			const response = await post(path, form);
			expect(response.status, path).toBe(303);
			expect(response.headers.get('location'), path).toBe('/accesso');
		}
		expect(await stored()).toEqual(before);
	});

	test('the static files stay public', async () => {
		const manifest = await visit('/manifest.webmanifest');
		expect(manifest.status).toBe(200);
		const { icons } = (await manifest.json()) as { icons: { src: string }[] };
		for (const path of [icons[0].src, '/service-worker.js'])
			expect((await visit(path)).status, path).toBe(200);
	});

	test('the sign-in page is open and not kept, and sends a signed-in user home', async () => {
		const page = await visit('/accesso');
		expect(page.status).toBe(200);
		expect(page.headers.get('cache-control')).toBe('private, no-store');
		const html = await page.text();
		expect(html).toContain('<title>Accedi – Ricettario collaborativo</title>');
		expect(html).toContain('Accedi con Google</button>');
		expect((await site.get('/schedario')).headers.get('cache-control')).toBe('private, no-store');
		expect((await site.get('/accesso')).headers.get('location')).toBe('/');
	});

	test('the button leads to Google, with a cookie of 10 minutes', async () => {
		// The address registered with Google is on `localhost`, where the cookie is not `Secure`.
		const origin = site.url.replace('127.0.0.1', 'localhost');
		for (const [base, secure] of [
			[origin, false],
			[site.url, true]
		] as const) {
			const response = await fetch(`${base}/accesso`, {
				method: 'POST',
				headers: { Origin: base, Accept: 'text/html' },
				body: new URLSearchParams(),
				redirect: 'manual'
			});
			expect(response.status).toBe(303);
			const url = new URL(response.headers.get('location')!);
			expect(url.origin + url.pathname).toBe('https://accounts.google.com/o/oauth2/v2/auth');
			expect(url.searchParams.get('client_id')).toBe('e2e-client-id');
			expect(url.searchParams.get('redirect_uri')).toBe(`${base}/accesso/google`);
			const cookie = response.headers.get('set-cookie')!;
			for (const part of ['Max-Age=600', 'Path=/accesso/google', 'HttpOnly', 'SameSite=Lax'])
				expect(cookie).toContain(part);
			expect(cookie.includes('Secure')).toBe(secure);
		}
	});

	test('a wrong return from Google ends on the sign-in page with the reason', async () => {
		const response = await visit('/accesso/google?state=x&code=y');
		expect(response.headers.get('location')).toBe('/accesso?errore=google');
		expect(await (await visit('/accesso?errore=google')).text()).toContain(
			'Accesso non riuscito. Riprova.'
		);
	});

	test('the owner makes an invite that a visitor can open, and revokes it', async () => {
		const owner = await signIn(site.statePath, { email: ownerEmail });
		const made = await post('/utenti?/create', { recipient: 'Zia Carla' }, owner);
		expect(made.status).toBe(200);
		const path = (await made.text()).match(/\/invito\/[\w-]{43}/)![0];
		const open = await visit(path);
		expect(open.status).toBe(200);
		expect(await open.text()).toContain('Accedi con Google</button>');
		expect((await site.get(path)).headers.get('location')).toBe('/');

		const id = (await query(site.statePath, 'select id from invite'))[0].id as number;
		// Another user can do nothing of this.
		expect((await site.get('/utenti')).status).toBe(404);
		for (const [action, form] of [
			['create', { recipient: 'Io' }],
			['revoke', { id: String(id) }]
		] as const)
			expect((await post(`/utenti?/${action}`, form, site.cookie)).status).toBe(404);
		expect(await query(site.statePath, 'select id from invite')).toEqual([{ id }]);

		expect((await post('/utenti?/create', { recipient: ' ' }, owner)).status).toBe(400);
		expect((await post('/utenti?/revoke', { id: String(id) }, owner)).status).toBe(200);
		const revoked = await visit(path);
		expect(revoked.status).toBe(200);
		expect(await revoked.text()).toContain('Questo invito non è più valido');
	});

	test('a reader reads but has no add pages; the owner changes level and blocks', async () => {
		const reader = await signIn(site.statePath, { level: 'read' });
		for (const path of ['/', '/schedario', '/ingredienti', '/ricette/pasta-aglio-olio'])
			expect((await site.get(path, reader)).status, path).toBe(200);
		expect((await site.get('/foto/ricette/pasta-aglio-olio', reader)).status).toBe(200);
		expect(await (await site.get('/', reader)).text()).not.toContain('href="/aggiungi"');
		for (const path of [
			'/aggiungi',
			'/aggiungi/ricetta',
			'/aggiungi/ricetta/title',
			'/aggiungi/ingrediente/riepilogo',
			'/aggiungi/ricetta/ingredients/1/quantity'
		])
			expect((await site.get(path, reader)).status, path).toBe(404);
		expect((await post('/aggiungi/ricetta/riepilogo?/save', {}, reader)).status).toBe(404);
		expect((await post('/aggiungi/ricetta/riepilogo?/save', {}, site.cookie)).status).toBe(400);

		const owner = await signIn(site.statePath, { email: ownerEmail, level: 'read' });
		expect((await site.get('/aggiungi', owner)).status).toBe(200);
		const [{ user_id: id }] = await query(
			site.statePath,
			'select user_id from session order by rowid desc limit 1'
		);
		const mine = String(id);
		const [{ id: guest }] = await query(site.statePath, "select id from user where level = 'read'");
		expect((await post('/utenti?/block', { id: mine }, owner)).status).toBe(400);
		expect((await post('/utenti?/block', { id: String(guest) }, site.cookie)).status).toBe(404);
		expect((await post('/utenti?/level', { id: String(guest), level: 'add' }, owner)).status).toBe(
			200
		);
		expect((await site.get('/aggiungi', reader)).status).toBe(200);
		expect((await post('/utenti?/block', { id: String(guest) }, owner)).status).toBe(200);
		expect((await site.get('/schedario', reader)).headers.get('location')).toBe('/accesso');
		for (const path of ['/utenti', '/utenti/__data.json'])
			expect(await (await site.get(path, owner)).text()).not.toMatch(/sign_in|activity/);
	});

	test('signing out makes the cookie useless; a link does not sign out', async () => {
		const cookie = await signIn(site.statePath);
		expect((await site.get('/esci', cookie)).status).toBe(405);
		expect((await site.get('/schedario', cookie)).status).toBe(200);
		const out = await post('/esci', {}, cookie);
		expect(out.status).toBe(303);
		expect(out.headers.get('location')).toBe('/accesso');
		expect(out.headers.get('set-cookie')).toMatch(/^session=;.*Max-Age=0/);
		expect((await site.get('/schedario', cookie)).status).toBe(303);
	});
});

test('without the configuration the site starts and stays closed', async () => {
	const site = await serve(content({}, {}), [], { GOOGLE_CLIENT_SECRET: '' });
	try {
		const page = await site.get('/accesso', '');
		expect(page.status).toBe(200);
		const html = await page.text();
		expect(html).toContain("L'accesso non è ancora configurato.");
		expect(html).not.toContain('Accedi con Google');
		const posted = await fetch(`${site.url}/accesso`, {
			method: 'POST',
			headers: { Origin: site.url, Accept: 'text/html' },
			body: new URLSearchParams()
		});
		expect(posted.status).toBe(503);
		expect((await site.get('/schedario', '')).headers.get('location')).toBe('/accesso');
	} finally {
		site.stop();
	}
});

test('the owner is the one of the configuration the site started with', async () => {
	const site = await serve(content({}, {}), [], { OWNER_EMAIL: 'new-owner@example.com' });
	try {
		const former = await signIn(site.statePath, { email: ownerEmail });
		expect((await site.get('/utenti', former)).status).toBe(404);
		expect((await site.get('/schedario', former)).status).toBe(200);
		const owner = await signIn(site.statePath, { email: 'new-owner@example.com' });
		expect((await site.get('/utenti', owner)).status).toBe(200);
	} finally {
		site.stop();
	}
});
