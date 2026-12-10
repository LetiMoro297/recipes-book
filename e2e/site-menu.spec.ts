import { expect, test } from '@playwright/test';
import { content, serve } from './support.ts';

const pages = [
	'/',
	'/schedario',
	'/ingredienti',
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

	test('on every page, in the header before the site name, with the popover markup', () => {
		for (const path of pages) {
			const parts = [
				'<button type="button" aria-label="Menu" popovertarget="site-menu"><span aria-hidden="true">☰</span></button>',
				'<nav id="site-menu" popover="" aria-label="Menu">',
				'<button type="button" aria-label="Chiudi il menu" popovertarget="site-menu" popovertargetaction="hide"><span aria-hidden="true">✕</span></button>',
				'<a href="/schedario">Ricette</a>',
				'<a href="/ingredienti">Ingredienti</a>',
				'</nav>',
				'<a href="/">Ricettario collaborativo</a>'
			];
			const text = header(htmls[path]);
			const positions = parts.map((p) => text.replace(/ aria-current="page"/, '').indexOf(p));
			expect(
				positions.every((p) => p >= 0),
				`${path}: ${text}`
			).toBe(true);
			expect(positions, path).toEqual([...positions].sort((a, b) => a - b));
		}
		expect(htmls['/no-such-page']).toContain('Pagina non trovata');
	});

	test('marks the entry of the current page only', () => {
		expect(current(htmls['/schedario'])).toEqual(['Ricette']);
		expect(current(htmls['/ingredienti'])).toEqual(['Ingredienti']);
		for (const path of ['/', '/ingredienti/aglio', '/ricette/pasta-aglio-olio'])
			expect(htmls[path], path).not.toContain('aria-current');
	});
});
