import { writeFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { content, query, serve } from './support.ts';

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
const all = (text: string, pattern: RegExp) => [...text.matchAll(pattern)].map((m) => m[1]);
/** The ingredient lines as text: name, quantity and unit, note. */
const lines = (html: string) =>
	all(html, /<li><a href="\/ingredienti\/[^"]*"[^>]*>([\s\S]*?)<\/li>/g).map((l) =>
		l
			.replace(/<[^>]+>/g, ' ')
			.replace(/\s+/g, ' ')
			.trim()
	);
const inOrder = (page: string, parts: string[]) => {
	// The menu in the header has its own "Ricette" and "Ingredienti".
	const html = page.slice(page.indexOf('</header>'));
	const at = parts.map((p) => html.indexOf(p));
	expect(at, parts.join(' < ')).not.toContain(-1);
	expect(at).toEqual([...at].sort((a, b) => a - b));
};

test.describe('recipe page', () => {
	let site: Site;

	test.beforeAll(async () => {
		site = await serve(
			content(
				{
					'pasta-aglio-olio': {
						title: 'Pasta aglio e olio',
						description: 'Pasta veloce.',
						servings: 4,
						prepMinutes: 15,
						cookMinutes: 90,
						difficulty: 3,
						source: 'Nonna Maria',
						link: 'https://www.example.com/ricette/pasta',
						notes: 'Si conserva due giorni.',
						tools: ['pentola', 'forno'],
						ingredients: [
							{ id: 'aglio', quantity: 6, unit: 'spicchio' },
							{ id: 'pasta', quantity: 500, unit: 'g' },
							{ id: 'uova', quantity: 2, note: 'sbattute' },
							{ id: 'sale' },
							{ id: 'aglio', quantity: 1, unit: 'spicchio', note: 'tritato' }
						],
						steps: ["Bollire l'acqua.", 'Scolare la pasta.']
					},
					torta: { title: 'Torta', course: 'dolce', ingredients: ['zucchero'] },
					pane: {
						title: 'Pane & <burro>',
						description: '<b>buono</b>',
						steps: ['Mescolare <i>piano</i>'],
						ingredients: [{ id: 'sale', note: 'a <cubetti>' }]
					},
					vegana: { title: 'Vegana', ingredients: ['aglio', 'pasta'] },
					vegetariana: { title: 'Vegetariana', ingredients: ['aglio', 'uova'] },
					altra: { title: 'Altra', ingredients: ['aglio', 'speck'] },
					gruppi: {
						title: 'Gruppi',
						ingredients: [
							{ id: 'pasta', group: 'Impasto' },
							{ id: 'uova', group: 'Impasto' },
							{ id: 'sale', group: 'Crema' }
						],
						steps: [
							{ group: 'Impasto', text: 'Uno.' },
							{ group: 'Impasto', text: 'Due.' },
							{ group: 'Cottura', text: 'Tre.' },
							{ group: 'Impasto', text: 'Quattro.' }
						]
					},
					ordinata: {
						title: 'Ordinata',
						ingredients: [
							{ id: 'zucchero', group: 'Impasto' },
							{ id: 'farina', quantity: 250, unit: 'g', group: 'Impasto' },
							{ id: 'uova', quantity: 2, group: 'Impasto' },
							{ id: 'uova', quantity: 3, group: 'Impasto' },
							{ id: 'burro', group: 'Crema' },
							{ id: 'acini', group: 'Crema' }
						]
					},
					lista: {
						title: 'Lista',
						ingredients: [
							{ id: 'uova', quantity: 2, group: 'Impasto' },
							{ id: 'uova', quantity: 1, group: 'Crema' }
						]
					},
					livello1: { title: 'Uno', difficulty: 1 },
					livello5: { title: 'Cinque', difficulty: 5 },
					unita: {
						title: 'Unità',
						ingredients: [
							{ id: 'aglio', quantity: 1, unit: 'spicchio' },
							{ id: 'aglio', quantity: 0.5, unit: 'spicchio' },
							{ id: 'aglio', quantity: 1.5, unit: 'spicchio' },
							{ id: 'pasta', quantity: 1, unit: 'g' },
							{ id: 'pasta', quantity: 12.5, unit: 'g' }
						]
					}
				},
				{
					aglio: { name: 'Aglio', allergens: ['milk'] },
					pasta: { name: 'Pasta', allergens: ['gluten', 'milk'] },
					uova: { name: 'Uova', diet: 'vegetarian', allergens: ['eggs'] },
					speck: { name: 'Speck', diet: 'none' },
					sale: 'Sale',
					zucchero: { name: 'Zucchero', allergens: ['none'] },
					farina: 'Farina',
					burro: 'Burro',
					acini: 'Àcini'
				}
			),
			['recipes/pasta-aglio-olio.webp']
		);
	});
	test.afterAll(() => site.stop());

	test('an existing recipe: 200, title, one h1, header', async () => {
		const response = await site.get('/ricette/pasta-aglio-olio');
		expect(response.status).toBe(200);
		const html = await response.text();
		expect(html.match(/<title>([^<]*)<\/title>/)?.[1]).toBe(
			'Pasta aglio e olio – Ricettario collaborativo'
		);
		expect(html.match(/<h1[ >]/g)).toHaveLength(1);
		expect(html).toMatch(/<h1[^>]*>Pasta aglio e olio<\/h1>/);
		expect(html).toMatch(headerLink);
	});

	test('an unknown recipe is the 404 page', async () => {
		const response = await site.get('/ricette/nope');
		expect(response.status).toBe(404);
		const html = await response.text();
		expect(html).toContain('Pagina non trovata');
		expect(html).toMatch(headerLink);
	});

	test('titles, descriptions, steps and notes are text', async () => {
		const html = await (await site.get('/ricette/pane')).text();
		expect(html).toContain('Pane &amp; &lt;burro>');
		expect(html).toContain('&lt;b>buono&lt;/b>');
		expect(html).toContain('Mescolare &lt;i>piano&lt;/i>');
		expect(html).toContain('a &lt;cubetti>');
		for (const raw of ['<burro>', '<b>', '<i>', '<cubetti>']) expect(html).not.toContain(raw);
	});

	test('the parts come in order', async () => {
		inOrder(await page(site, '/ricette/pasta-aglio-olio'), [
			'<img',
			'Primo',
			'<h1',
			'Pasta veloce.',
			'Difficoltà 3 su 5',
			'Preparazione',
			'Cottura',
			'>Ideatore<',
			'>Link<',
			'>Autore<',
			'Allergeni',
			'Ingredienti',
			'Persone',
			'Strumenti',
			'Procedimento',
			'Note'
		]);
	});

	test('times, origin, notes, tools and steps', async () => {
		const html = await page(site, '/ricette/pasta-aglio-olio');
		expect(html).toMatch(/Preparazione<\/span>\s*<span>15 min/);
		expect(html).toMatch(/Cottura<\/span>\s*<span>1 h 30 min/);
		expect(html).toContain('Nonna Maria');
		expect(html).toMatch(
			/<a href="https:\/\/www\.example\.com\/ricette\/pasta" target="_blank" rel="noopener noreferrer">\s*example\.com/
		);
		expect(html).toMatch(/Autore<\/span>\s*<span>Letizia</);
		expect(html).toContain('Si conserva due giorni.');
		inOrder(html, ['Strumenti', 'Pentola', 'Forno']);
		expect(html).toMatch(/<ol[^>]*>\s*<li>Bollire l'acqua\.<\/li>\s*<li>Scolare la pasta\.<\/li>/);
		const bare = await page(site, '/ricette/torta');
		expect(bare).not.toMatch(/Cottura|>Ideatore<|>Link<|Note|Strumenti|Allergeni/);
		expect(bare).toContain('>Autore<');
	});

	test('groups: subheadings for lines, bold names where the step group changes, continuous numbering', async () => {
		const html = await page(site, '/ricette/gruppi');
		inOrder(html, [
			'<h3 class="group">Impasto</h3>',
			'>Pasta</a>',
			'>Uova</a>',
			'<h3 class="group">Crema</h3>',
			'>Sale</a>'
		]);
		expect(all(html, /<strong>([^<]*)<\/strong>/g)).toEqual(['Impasto', 'Cottura', 'Impasto']);
		expect(html).toMatch(
			/<strong>Impasto<\/strong><\/p>\s*<ol class="steps" start="1"><li>Uno\.<\/li>\s*<li>Due\.<\/li><\/ol>\s*<p class="group"><strong>Cottura<\/strong><\/p>\s*<ol class="steps" start="3"><li>Tre\.<\/li><\/ol>\s*<p class="group"><strong>Impasto<\/strong><\/p>\s*<ol class="steps" start="4"><li>Quattro\.<\/li>/
		);
	});

	test('grouped lines sorted by name inside each group; the shopping list keeps the order written', async () => {
		const html = await page(site, '/ricette/ordinata');
		inOrder(html, ['<h3 class="group">Impasto</h3>', '<h3 class="group">Crema</h3>']);
		expect(all(html, /<a href="\/ingredienti\/[^"]*"[^>]*>([^<]*)<\/a>/g)).toEqual([
			'Farina',
			'Uova',
			'Uova',
			'Zucchero',
			'Àcini',
			'Burro'
		]);
		const sheet = html.match(/<section id="shopping-list".*?<\/section>/s)?.[0] ?? '';
		expect(
			all(sheet, /<li>([\s\S]*?)<\/li>/g).map((row) =>
				row
					.replace(/<[^>]+>/g, ' ')
					.replace(/\s+/g, ' ')
					.trim()
			)
		).toEqual(['Zucchero', 'Farina 250 g', 'Uova 5', 'Burro', 'Àcini']);
	});

	test('a photo is an image that is served; without it there is a hidden placeholder', async () => {
		const html = await page(site, '/ricette/pasta-aglio-olio');
		expect(html).toMatch(/<img src="\/foto\/ricette\/pasta-aglio-olio" alt="Pasta aglio e olio"/);
		expect((await site.get('/foto/ricette/pasta-aglio-olio')).status).toBe(200);
		const bare = await page(site, '/ricette/torta');
		expect(bare).not.toContain('<img');
		expect(bare).toMatch(/<svg[^>]*aria-hidden="true"/);
		expect(bare).toContain('Dolce');
	});

	test('the diet is derived from the ingredients', async () => {
		const vegan = await page(site, '/ricette/vegana');
		expect(vegan).toContain('data-diet="vegan"');
		expect(vegan).toContain('>Vegana<');
		const vegetarian = await page(site, '/ricette/vegetariana');
		expect(vegetarian).toContain('data-diet="vegetarian"');
		expect(vegetarian).toContain('>Vegetariana<');
		expect(vegetarian).not.toContain('Vegana');
		const none = await page(site, '/ricette/altra');
		expect(none).toContain('data-diet="none"');
		expect(none).toContain('Primo');
		expect(none).not.toMatch(/Vegana|Vegetariana/);
	});

	test('the difficulty', async () => {
		for (const [id, level] of [
			['livello1', 1],
			['pasta-aglio-olio', 3],
			['livello5', 5]
		] as const) {
			const html = await page(site, `/ricette/${id}`);
			expect(html.match(/<svg[^>]*class="on"/g), id).toHaveLength(level);
			expect(html, id).toContain(`Difficoltà ${level} su 5`);
		}
	});

	test('the ingredient lines, alphabetical, with quantity, unit and note', async () => {
		const html = await page(site, '/ricette/pasta-aglio-olio');
		expect(lines(html)).toEqual([
			'Aglio 6 spicchi',
			'Aglio 1 spicchio tritato',
			'Pasta 500 g',
			'Sale',
			'Uova 2 sbattute'
		]);
		expect(html).toContain('<a href="/ingredienti/aglio" data-ingredient-name="">Aglio</a>');
		expect(html).toMatch(/<input[^>]*value="4"/);
	});

	test('the unit is singular up to 1 and plural above', async () => {
		expect(lines(await page(site, '/ricette/unita'))).toEqual([
			'Aglio 1 spicchio',
			'Aglio 0,5 spicchio',
			'Aglio 1,5 spicchi',
			'Pasta 1 g',
			'Pasta 13 g'
		]);
	});

	test('allergens: the union in EU order', async () => {
		const html = await page(site, '/ricette/pasta-aglio-olio');
		const list = html.match(/Allergeni<\/span>\s*<ul>([\s\S]*?)<\/ul>/)?.[1];
		expect(all(list ?? '', /<li>([^<]*)<\/li>/g)).toEqual(['Glutine', 'Uova', 'Latte']);
	});

	test('allergens: a warning names the ingredients that state none', async () => {
		const warning = 'Allergeni incompleti: non indicati per Sale.';
		inOrder(await page(site, '/ricette/pasta-aglio-olio'), ['>Latte<', warning, '>Ingredienti<']);
		expect(await page(site, '/ricette/torta')).not.toContain('Allergeni incompleti');
	});

	test('the shopping list: a button for a recipe with groups, its ingredients summed, none without groups', async () => {
		const html = await page(site, '/ricette/lista');
		expect(html).toMatch(
			/<button type="button" popovertarget="shopping-list">\s*<span aria-hidden="true">🛒<\/span>\s*Lista della spesa\s*<\/button>/
		);
		const sheet = html.match(/<section id="shopping-list".*?<\/section>/s)?.[0] ?? '';
		expect(all(sheet, /<li>([\s\S]*?)<\/li>/g).map((row) => row.replace(/<[^>]+>/g, ''))).toEqual([
			'Uova 3'
		]);
		expect(await page(site, '/ricette/torta')).not.toContain('Lista della spesa');
	});

	test('the ingredient links are served', async () => {
		const html = await page(site, '/ricette/pasta-aglio-olio');
		const links = [...new Set(all(html, /<a href="(\/ingredienti\/[^"]*)"/g))];
		expect(links).toContain('/ingredienti/aglio');
		// Plain links: the ingredient card is opened by a click only.
		expect(html).not.toContain('id="ingredient-card"');
		for (const link of links) expect((await site.get(link)).status, link).toBe(200);
	});
});

test('the page shows the database at every request, not the YAML files', async () => {
	const folder = content({ pasta: 'Pasta' }, { aglio: 'Aglio' });
	const site = await serve(folder);
	try {
		writeFileSync(`${folder}/recipes/pasta.yaml`, 'title: Dal file\n');
		expect(await (await site.get('/ricette/pasta')).text()).toContain('>Pasta<');
		await query(site.statePath, "update recipe set title = 'Pasta nuova' where id = 'pasta'");
		expect(await (await site.get('/ricette/pasta')).text()).toContain('>Pasta nuova<');
	} finally {
		site.stop();
	}
});
