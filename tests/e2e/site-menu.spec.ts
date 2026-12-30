import { expect, test } from '@playwright/test';
import { content, ownerEmail, serve, signIn } from './support.ts';

const pages = [
	'/',
	'/schedario',
	'/ingredienti',
	'/aggiungi',
	'/aggiungi/ricetta/title',
	'/ingredienti/aglio',
	'/ricette/pasta-aglio-olio',
	'/no-such-page'
];

/** The header of a page, without comments and without the scoping classes of Svelte. */
const header = (html: string) =>
	(html.match(/<header[\s\S]*?<\/header>/)?.[0] ?? '')
		.replace(/<!--.*?-->/g, '')
		.replace(/ ?class="svelte-\w+"/g, '');
const current = (html: string) =>
	[...html.matchAll(/<a [^>]*aria-current="page"[^>]*>([^<]*)</g)].map((m) => m[1]);

test.describe('site menu', () => {
	let site: Awaited<ReturnType<typeof serve>>;
	const htmls: Record<string, string> = {};

	test.beforeAll(async () => {
		site = await serve(content({ 'pasta-aglio-olio': 'Pasta aglio e olio' }, { aglio: 'Aglio' }));
		for (const path of pages) htmls[path] = await (await site.get(path)).text();
	});
	test.afterAll(() => site.stop());

	const menu = [
		'<button type="button" aria-label="Menu" popovertarget="site-menu"><span aria-hidden="true">☰</span></button>',
		'<nav id="site-menu" popover="" aria-label="Menu">',
		'<button type="button" aria-label="Chiudi il menu" popovertarget="site-menu" popovertargetaction="hide"><span aria-hidden="true">✕</span></button>',
		'<a href="/schedario">Ricette</a>',
		'<a href="/ingredienti">Ingredienti</a>',
		'<form method="post" action="/esci"><button>Esci</button></form>',
		'</nav>'
	];
	const inOrder = (path: string, parts: string[]) => {
		const text = header(htmls[path]).replace(/ aria-current="page"/, '');
		const positions = parts.map((p) => text.indexOf(p));
		expect(
			positions.every((p) => p >= 0),
			`${path}: ${text}`
		).toBe(true);
		expect(positions, path).toEqual([...positions].sort((a, b) => a - b));
		const nav = text.match(/<nav[\s\S]*?<\/nav>/)![0];
		expect(
			[...nav.matchAll(/<a href="([^"]*)"/g)].map((m) => m[1]),
			path
		).toEqual(['/schedario', '/ingredienti']);
		expect(nav.match(/<button/g), path).toHaveLength(2);
	};

	test('on every page but the home, in the header before the site name, with the popover markup', () => {
		for (const path of pages.filter((p) => p !== '/'))
			inOrder(path, [...menu, '<a href="/">Ricettario collaborativo</a>']);
		expect(htmls['/no-such-page']).toContain('Pagina non trovata');
	});

	test('on the home, only the menu: no link to the home and no site name', () => {
		inOrder('/', menu);
		const text = header(htmls['/']);
		expect(text).not.toContain('<a href="/"');
		expect(text).not.toContain('Ricettario collaborativo');
	});

	test('has the management links for the owner, "Gestione utenti" marked on its page', async () => {
		const owner = await signIn(site.statePath, { email: ownerEmail.toUpperCase() });
		const response = await site.get('/utenti', owner);
		expect(response.status).toBe(200);
		const text = header(await response.text());
		expect([...text.matchAll(/<a href="([^"]*)"/g)].map((m) => m[1])).toEqual([
			'/schedario',
			'/ingredienti',
			'/gestione',
			'/utenti',
			'/'
		]);
		expect(text).toContain('>Gestione elenchi</a>');
		expect(current(text)).toEqual(['Gestione utenti']);
	});

	test('is not shown to a visitor, who has the site name in the same place', async () => {
		const html = await (await site.get('/accesso', '')).text();
		expect(html).not.toContain('aria-label="Menu"');
		expect(header(html)).toMatch(
			/<span class="spacer[^>]*><\/span>\s*<a href="\/">Ricettario collaborativo<\/a>\s*<span class="spacer/
		);
	});

	test('marks the entry of the current page only', () => {
		expect(current(htmls['/schedario'])).toEqual(['Ricette']);
		expect(current(htmls['/ingredienti'])).toEqual(['Ingredienti']);
		for (const path of [
			'/',
			'/aggiungi',
			'/ingredienti/aglio',
			'/ricette/pasta-aglio-olio',
			'/aggiungi/ricetta/title'
		])
			expect(htmls[path], path).not.toContain('aria-current');
	});
});
