import { execFileSync } from 'node:child_process';
import { expect, test } from '@playwright/test';
import { content, serve, tempDir } from './support.ts';

type Site = Awaited<ReturnType<typeof serve>>;

const headerLink =
	/<header[^>]*>[\s\S]*<a href="\/"[^>]*>Ricettario collaborativo<\/a>[\s\S]*<\/header>/;

/** The HTML of a page without comments and without the scoping classes of Svelte. */
const page = async (site: Site, path: string) =>
	(await (await site.get(path)).text())
		.replace(/<!--.*?-->/g, '')
		.replace(/ ?svelte-\w+/g, '')
		.replace(/class="\s+/g, 'class="')
		.replace(/ class=""/g, '');
/** The first group of every match, in order. */
const all = (text: string, pattern: RegExp) => [...text.matchAll(pattern)].map((m) => m[1]);
const seasonOf = (html: string) => html.match(/<ol[\s\S]*?<\/ol>/)?.[0] ?? '';
const lineOf = (html: string, label: string) =>
	html.match(new RegExp(`<span class="label">${label}</span>\\s*<ul>([\\s\\S]*?)</ul>`))?.[1];
const names = (html: string | undefined) =>
	all(html ?? '', /<li>(?:<span[^>]*>[^<]*<\/span> )?([^<]*)<\/li>/g);

test.describe('ingredient page', () => {
	let site: Site;

	test.beforeAll(async () => {
		site = await serve(
			content(
				{
					zuppa: { title: 'Zuppa', ingredients: ['aglio'] },
					'aglio-olio': { title: 'Pasta aglio e olio', ingredients: ['aglio', 'olio', 'aglio'] },
					torta: { title: 'Torta', ingredients: ['olio'] }
				},
				{
					aglio: {
						name: 'Aglio',
						description: 'Bulbo aromatico.',
						months: [8, 6, 7],
						origin: ['ES', 'IT'],
						allergens: ['milk', 'gluten', 'eggs']
					},
					olio: { name: 'Olio', cost: 'medium', diet: 'vegetarian', origin: ['FR', 'ES', 'DE'] },
					pepe: {
						name: 'Sale & <pepe>',
						description: '<b>forte</b>',
						cost: 'high',
						diet: 'none',
						months: [12, 1],
						origin: ['FR', 'ES', 'DE', 'IT', 'PT']
					},
					sale: 'Sale'
				}
			),
			{ 'ingredients/aglio.png': 'ingredient photo' }
		);
	});
	test.afterAll(() => site.stop());

	test('an existing ingredient: 200, title, one h1, header', async () => {
		const response = await site.get('/ingredienti/aglio');
		expect(response.status).toBe(200);
		const html = await response.text();
		expect(html.match(/<title>([^<]*)<\/title>/)?.[1]).toBe('Aglio – Ricettario collaborativo');
		expect(html.match(/<h1[ >]/g)).toHaveLength(1);
		expect(html).toMatch(/<h1[^>]*>Aglio<\/h1>/);
		expect(html).toMatch(headerLink);
	});

	test('an unknown ingredient is the 404 page', async () => {
		const response = await site.get('/ingredienti/nope');
		expect(response.status).toBe(404);
		const html = await response.text();
		expect(html).toContain('Pagina non trovata');
		expect(html).toMatch(headerLink);
	});

	test('names and descriptions are text', async () => {
		const html = await (await site.get('/ingredienti/pepe')).text();
		expect(html).toContain('Sale &amp; &lt;pepe>');
		expect(html).toContain('&lt;b>forte&lt;/b>');
		expect(html).not.toContain('<pepe>');
		expect(html).not.toContain('<b>');
	});

	test('the parts come in order', async () => {
		const html = await page(site, '/ingredienti/aglio');
		const positions = [
			'<a href="/ingredienti"><span aria-hidden="true">←</span> Ingredienti',
			'<img',
			'Verdura',
			'<h1',
			'Bulbo aromatico.',
			'Costo basso',
			'<ol',
			'Origine',
			'Allergeni',
			'<details'
		].map((part) => html.indexOf(part));
		expect(positions.every((p) => p >= 0)).toBe(true);
		expect(positions).toEqual([...positions].sort((a, b) => a - b));
	});

	test('a photo is an image that is served; without it there is a hidden placeholder', async () => {
		const html = await page(site, '/ingredienti/aglio');
		expect(html).toMatch(/<img src="\/foto\/ingredienti\/aglio" alt="Aglio"/);
		expect((await site.get('/foto/ingredienti/aglio')).status).toBe(200);
		const bare = await page(site, '/ingredienti/olio');
		expect(bare).not.toContain('<img');
		expect(bare).toMatch(/<svg[^>]*aria-hidden="true"/);
	});

	test('category, diet badge and accent', async () => {
		const vegan = await page(site, '/ingredienti/aglio');
		expect(vegan).toContain('data-diet="vegan"');
		expect(vegan).toContain('>Verdura<');
		expect(vegan).toContain('>Vegano<');
		const vegetarian = await page(site, '/ingredienti/olio');
		expect(vegetarian).toContain('data-diet="vegetarian"');
		expect(vegetarian).toContain('>Vegetariano<');
		expect(vegetarian).not.toContain('Vegano');
		const none = await page(site, '/ingredienti/pepe');
		expect(none).toContain('data-diet="none"');
		expect(none).toContain('>Verdura<');
		expect(none).not.toMatch(/Vegan|Vegetarian/);
	});

	test('the description and the cost', async () => {
		expect(await page(site, '/ingredienti/aglio')).toMatch(/<\/h1>\s*<p>Bulbo aromatico\.<\/p>/);
		expect(await page(site, '/ingredienti/sale')).not.toMatch(/<\/h1>\s*<p>/);
		for (const [id, level, label] of [
			['aglio', 1, 'Costo basso'],
			['olio', 2, 'Costo medio'],
			['pepe', 3, 'Costo alto']
		] as const) {
			const html = await page(site, `/ingredienti/${id}`);
			expect(html.match(/class="on">€/g), id).toHaveLength(level);
			expect(html.match(/€/g), id).toHaveLength(3);
			expect(html, id).toContain(label);
		}
	});

	test('the season strip, in calendar order whatever the written order', async () => {
		const strip = seasonOf(await page(site, '/ingredienti/aglio'));
		expect(all(strip, /<span aria-hidden="true">(.)<\/span>/g).join('')).toBe('GFMAMGLASOND');
		expect(all(strip, /<span class="sr-only">([^<]*)<\/span>/g)).toEqual([
			...'gennaio febbraio marzo aprile maggio'.split(' '),
			'giugno (di stagione)',
			'luglio (di stagione)',
			'agosto (di stagione)',
			...'settembre ottobre novembre dicembre'.split(' ')
		]);
		const wrapped = all(seasonOf(await page(site, '/ingredienti/pepe')), /sr-only">([^<]*)</g);
		expect(wrapped.filter((t) => t.includes('(di stagione)'))).toEqual([
			'gennaio (di stagione)',
			'dicembre (di stagione)'
		]);
	});

	test('all year: all 12 cells highlighted, like with the 12 months written', async () => {
		const html = await page(site, '/ingredienti/olio');
		const strip = seasonOf(html);
		expect(all(strip, /sr-only">([^<]*)</g)).toHaveLength(12);
		expect(strip.match(/<li class="on">/g)).toHaveLength(12);
		expect(strip).toContain('gennaio (di stagione)');
		expect(strip).toContain('dicembre (di stagione)');
		expect(html).not.toContain("Tutto l'anno");
	});

	test('the back link to the ingredient list is the first element of the page', async () => {
		const html = await page(site, '/ingredienti/aglio');
		expect(html).toMatch(
			/<main[^>]*>\s*<a href="\/ingredienti"><span aria-hidden="true">←<\/span> Ingredienti<\/a>\s*<article/
		);
		expect(html).not.toContain('Torna alla home');
	});

	test('origin: Italy first, written order, at most three then "e altri", hidden when empty', async () => {
		expect(names(lineOf(await page(site, '/ingredienti/aglio'), 'Origine'))).toEqual([
			'Italia',
			'Spagna'
		]);
		expect(await page(site, '/ingredienti/aglio')).toContain('🇮🇹');
		expect(names(lineOf(await page(site, '/ingredienti/olio'), 'Origine'))).toEqual([
			'Francia',
			'Spagna',
			'Germania'
		]);
		const many = await page(site, '/ingredienti/pepe');
		expect(names(lineOf(many, 'Origine'))).toEqual(['Italia', 'Francia', 'Spagna', 'e altri']);
		expect(many).not.toMatch(/Germania|Portogallo/);
		expect(await page(site, '/ingredienti/sale')).not.toContain('Origine');
	});

	test('allergens in the EU order, hidden when empty', async () => {
		expect(names(lineOf(await page(site, '/ingredienti/aglio'), 'Allergeni'))).toEqual([
			'Glutine',
			'Uova',
			'Latte'
		]);
		expect(await page(site, '/ingredienti/sale')).not.toContain('Allergeni');
	});

	test('the recipes using the ingredient, once each and in order, closed by default', async () => {
		const html = await page(site, '/ingredienti/aglio');
		expect(html).toContain('<details>');
		expect(html).not.toMatch(/<details[^>]* open/);
		expect(html).toContain('<summary>Ricette con questo ingrediente (2)</summary>');
		expect(all(html, /<a href="(\/ricette\/[^"]*)">([^<]*)<\/a>/g)).toEqual([
			'/ricette/aglio-olio',
			'/ricette/zuppa'
		]);
		expect(html).not.toContain('Torta');
	});

	test('no recipe: the text, no details and no recipe link', async () => {
		const html = await page(site, '/ingredienti/sale');
		expect(html).toContain('Nessuna ricetta usa ancora questo ingrediente.');
		expect(html).not.toMatch(/<details|\/ricette\//);
	});

	test('nothing comes from another origin', async () => {
		const base = `${site.url}/ingredienti/aglio`;
		const html = await (await fetch(base)).text();
		const references = [
			...all(html, /(?:href|src)="([^"]+)"/g),
			...all(html, /url\(\s*['"]?([^'")]+)/g)
		];
		for (const sheet of references.filter((r) => /\.css(\?|$)/.test(r))) {
			const css = await (await fetch(new URL(sheet, base))).text();
			references.push(...all(css, /url\(\s*['"]?([^'")]+)/g));
		}
		expect(references.length).toBeGreaterThan(0);
		for (const reference of references)
			expect(new URL(reference, base).origin, reference).toBe(site.url);
	});

	test('the link of the home is served', async () => {
		const home = await (await site.get('/')).text();
		const link = home.match(/<a href="(\/ingredienti\/aglio)">/)?.[1];
		expect(link).toBe('/ingredienti/aglio');
		expect((await site.get(link!)).status).toBe(200);
	});
});

test('the page reflects a re-import without a restart', async () => {
	const site = await serve(content({}, { aglio: 'Aglio' }));
	try {
		expect(await (await site.get('/ingredienti/aglio')).text()).toContain('>Aglio<');
		execFileSync('node', ['scripts/import-content.ts'], {
			env: {
				...process.env,
				...site.env,
				PHOTOS_PATH: tempDir(),
				CONTENT_PATH: content({}, { aglio: 'Aglio rosso' })
			}
		});
		expect(await (await site.get('/ingredienti/aglio')).text()).toContain('>Aglio rosso<');
	} finally {
		site.stop();
	}
});
