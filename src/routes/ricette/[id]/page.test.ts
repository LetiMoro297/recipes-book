import { readFileSync, readdirSync } from 'node:fs';
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import Page from './+page.svelte';

type Data = Parameters<typeof render<typeof Page>>[1] extends
	{ props: { data: infer D } } | undefined
	? D
	: never;
type Recipe = Data['recipe'];
type Line = Recipe['ingredients'][number];

const line = (changes: Partial<Line> = {}): Line => ({
	id: 'pasta',
	name: 'Pasta',
	quantity: null,
	unit: null,
	note: null,
	group: null,
	...changes
});
const ingredients: Data['ingredients'] = [
	{
		id: 'pasta',
		name: 'Pasta',
		categoryName: 'Cereali',
		diet: 'vegan',
		cost: 'low',
		photo: null,
		allergens: [],
		noAllergens: true
	}
];
const steps = (...texts: string[]) => texts.map((text) => ({ text, group: null }));
const grouped = (...pairs: [string, string][]) => pairs.map(([group, text]) => ({ group, text }));
const base: Recipe = {
	id: 'pasta-aglio-olio',
	title: 'Pasta aglio e olio',
	indexTitle: null,
	description: 'Pasta veloce.',
	servings: 4,
	prepMinutes: 15,
	cookMinutes: null,
	difficulty: 2,
	courseId: 'primo',
	courseName: 'Primo',
	source: null,
	link: null,
	author: 'Letizia',
	notes: null,
	photo: null,
	version: 1,
	tools: [],
	ingredients: [line()],
	steps: steps('Bollire l’acqua.'),
	allergens: [],
	unstatedAllergens: [],
	missingIngredients: [],
	diet: 'vegan'
};

/** The body without comments and without the scoping classes of Svelte. */
const body = (changes: Partial<Recipe> = {}) =>
	render(Page, { props: { data: { recipe: { ...base, ...changes }, ingredients } } })
		.body.replace(/<!--.*?-->/g, '')
		.replace(/ ?svelte-\w+/g, '')
		.replace(/class=" +/g, 'class="')
		.replace(/ class=""/g, '')
		.replace(/ data-ingredient-name=""/g, '');
const head = (changes: Partial<Recipe> = {}) =>
	render(Page, { props: { data: { recipe: { ...base, ...changes }, ingredients } } }).head;
const all = (text: string, pattern: RegExp) => [...text.matchAll(pattern)].map((m) => m[1]);
const inOrder = (text: string, parts: string[]) => {
	const at = parts.map((p) => text.indexOf(p));
	expect(at, parts.join(' < ')).not.toContain(-1);
	expect(at).toEqual([...at].sort((a, b) => a - b));
};
const lines = (text: string) =>
	all(text, /<li><a [^>]*>[^<]*<\/a>(.*?)<\/li>/g).map((l) =>
		l
			.replace(/<[^>]+>/g, ' ')
			.replace(/\s+/g, ' ')
			.trim()
	);
/** The names of the ingredient lines, in order (the links of the lines, not the shopping sheet). */
const names = (text: string) => all(text, /<a href="\/ingredienti\/[^"]*">([^<]*)<\/a>/g);

describe('recipe page', () => {
	const marks = (text: string) => text.match(/aria-label="Può essere incompleto/g)?.length ?? 0;

	it('says at the top what is missing, with a triangle where diet and allergens are', () => {
		const missing = body({ missingIngredients: ['Aglio', 'Olio'], diet: 'none', allergens: [] });
		inOrder(missing, ['Mancano degli ingredienti: Aglio, Olio.', '<h1>']);
		expect(missing).not.toContain('class="badge"');
		// The warning, the badge's place and the label of the allergens.
		expect(marks(missing)).toBe(3);
		expect(missing).toMatch(/Allergeni<\/span>\s*<svg[^>]*aria-label="Può essere incompleto/);
		expect(body({ missingIngredients: ['Aglio'] })).toContain('Manca un ingrediente: Aglio.');
		const complete = body();
		expect(marks(complete)).toBe(0);
		expect(complete).not.toMatch(/Manca/);
	});

	it('links to the edit only for who can edit', () => {
		const links = (canEdit?: boolean) => {
			const { body } = render(Page, { props: { data: { recipe: base, ingredients, canEdit } } });
			return body.match(/<a [^>]*href="\/modifica[^>]*>[^<]*</g) ?? [];
		};
		expect(links(true)).toEqual([
			expect.stringMatching(/href="\/modifica\/ricetta\/pasta-aglio-olio\/riepilogo".*>Modifica</)
		]);
		expect([...links(false), ...links()]).toEqual([]);
	});

	it('offers the deletion, with its confirmation, only to the owner, at the end', () => {
		const page = (isOwner?: boolean) =>
			render(Page, { props: { data: { recipe: base, ingredients, isOwner, canEdit: true } } }).body;
		for (const other of [page(false), page()]) expect(other).not.toMatch(/Elimina|delete-recipe/);
		const text = page(true).replace(/<!--.*?-->| ?class="svelte-\w+"/g, '');
		inOrder(text, [
			'Procedimento',
			'popovertarget="delete-recipe">Elimina</button>',
			'Eliminare «Pasta aglio e olio»?',
			'Non si può annullare.',
			'action="?/delete"',
			'Sì, elimina la ricetta',
			'Annulla'
		]);
		expect(text).toMatch(/<form method="POST" action="\?\/delete"/);
		expect(text).toMatch(/popovertargetaction="hide" autofocus[^>]*>\s*Annulla/);
	});

	it('shows every part in order', () => {
		inOrder(
			body({
				photo: 'p.jpg',
				cookMinutes: 20,
				source: 'Nonna Maria',
				link: 'https://example.com/pasta',
				notes: 'Si conserva.',
				allergens: ['milk'],
				tools: ['Pentola', 'Forno'],
				steps: steps('Uno', 'Due')
			}),
			[
				'<img',
				'Primo',
				'<h1>',
				'Pasta veloce.',
				'Difficoltà 2 su 5',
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
			]
		);
	});

	it('renders plain ingredient links and no ingredient card', () => {
		const text = body();
		expect(text).toContain('<a href="/ingredienti/pasta">Pasta</a>');
		expect(text).not.toContain('ingredient-card');
	});

	it('has the title and one h1', () => {
		expect(head()).toContain('<title>Pasta aglio e olio – Ricettario collaborativo</title>');
		expect(body().match(/<h1>/g)).toHaveLength(1);
		expect(body()).toMatch(/<h1>Pasta aglio e olio<\/h1>\s*<p>Pasta veloce\.<\/p>/);
	});

	it('shows the photo, or a hidden placeholder without it', () => {
		expect(body({ photo: 'p.jpg' })).toMatch(
			/<img src="\/foto\/ricette\/pasta-aglio-olio" alt="Pasta aglio e olio"/
		);
		const text = body();
		expect(text).not.toContain('<img');
		expect(text).toMatch(/<svg[^>]*aria-hidden="true"/);
		expect(text).toContain('aspect-ratio: 4 / 3');
	});

	it.each([
		['vegan', 'Vegana', 'Vegetariana'],
		['vegetarian', 'Vegetariana', 'Vegana'],
		['none', null, 'Vegan']
	] as const)('shows the badge of the diet %s', (diet, shown, absent) => {
		const text = body({ diet });
		expect(text).toContain(`data-diet="${diet}"`);
		expect(text).toContain('Primo');
		if (shown) expect(text).toContain(`<span class="badge">${shown}</span>`);
		else expect(text).not.toContain('badge');
		expect(text).not.toContain(absent);
	});

	it.each([1, 3, 5])('shows %i filled hats out of 5 for the difficulty', (level) => {
		const text = body({ difficulty: level });
		expect(text.match(/<svg[^>]*class="on"/g)).toHaveLength(level);
		expect(text.match(/<svg[^>]*viewBox="0 0 24 24"/g)).toHaveLength(5);
		expect(text).toContain(`Difficoltà ${level} su 5`);
	});

	it('shows the preparation and, only when there is one, the cooking time', () => {
		const both = body({ prepMinutes: 15, cookMinutes: 90 });
		expect(both).toMatch(/Preparazione<\/span>\s*<span>15 min/);
		expect(both).toMatch(/Cottura<\/span>\s*<span>1 h 30 min/);
		expect(body()).not.toContain('Cottura');
		expect(body({ cookMinutes: 0 })).toContain('0 min');
	});

	it('shows inventor, link, author and notes', () => {
		const link = 'https://www.example.com/ricette/pasta';
		const notes = 'Si conserva due giorni.';
		const text = body({ source: 'Nonna Maria', link, author: 'Anna', notes });
		inOrder(text, ['>Ideatore<', 'Nonna Maria', '>Link<', '>Autore<', 'Anna', '>Note<', notes]);
		expect(text).toMatch(
			/<a href="https:\/\/www\.example\.com\/ricette\/pasta" target="_blank" rel="noopener noreferrer">\s*example\.com\s*<\/a>/
		);
	});

	it('shows only the author without inventor, link and notes', () => {
		expect(body()).toMatch(/Autore<\/span>\s*<span>Letizia</);
		expect(body()).not.toMatch(/>(Ideatore|Link|Note|Fonte)</);
	});

	it('escapes the author', () => {
		expect(body({ author: '<i>Anna</i>' })).toContain('&lt;i>Anna&lt;/i>');
	});

	it('lists the allergens once, in EU order, or nothing', () => {
		const text = body({ allergens: ['milk', 'eggs', 'gluten'] });
		expect(all(text, /<li>(Glutine|Uova|Latte)<\/li>/g)).toEqual(['Glutine', 'Uova', 'Latte']);
		expect(body()).not.toContain('Allergeni');
	});

	it('warns, after the known allergens, about the ingredients that state none', () => {
		const unstatedAllergens = ['Pasta', 'Uova'];
		const warning = '<p>Allergeni incompleti: non indicati per Pasta, Uova.</p>';
		inOrder(body({ allergens: ['milk'], unstatedAllergens }), [
			'<li>Latte</li>',
			warning,
			'>Ingredienti<'
		]);
		const alone = body({ unstatedAllergens });
		expect(alone).toContain(warning);
		expect(alone).not.toContain('>Allergeni<');
	});

	describe('ingredients', () => {
		it('shows name, quantity with unit and note, in this order', () => {
			const text = body({
				ingredients: [
					line({
						id: 'cipolla',
						name: 'Cipolla',
						quantity: 1,
						unit: { name: 'g', plural: null },
						note: 'tritata'
					})
				]
			});
			expect(text).toContain('<a href="/ingredienti/cipolla">Cipolla</a>');
			expect(lines(text)).toEqual(['1 g tritata']);
			expect(text).toContain('<small>tritata</small>');
		});

		it('writes the unit in the plural from 2', () => {
			const text = body({
				ingredients: [
					line({
						id: 'aglio',
						name: 'Aglio',
						quantity: 6,
						unit: { name: 'spicchio', plural: 'spicchi' }
					}),
					line({ quantity: 500, unit: { name: 'g', plural: null } })
				]
			});
			expect(lines(text)).toEqual(['6 spicchi', '500 g']);
			expect(text).toContain('<a href="/ingredienti/aglio">Aglio</a>');
			expect(text).toContain('<a href="/ingredienti/pasta">Pasta</a>');
		});

		it('shows a line without quantity, or with a quantity and no unit', () => {
			const text = body({
				ingredients: [
					line({ id: 'sale', name: 'Sale' }),
					line({ id: 'uova', name: 'Uova', quantity: 2 })
				]
			});
			expect(lines(text)).toEqual(['', '2']);
			expect(text).not.toContain('quantity">0');
		});

		it('shows no subheading without groups', () => {
			expect(body({ ingredients: [line(), line()] })).not.toContain('<h3');
		});

		it('shows a group subheading before each run of lines', () => {
			const text = body({
				ingredients: [
					line({ id: 'farina', name: 'Farina', group: 'Impasto' }),
					line({ id: 'uova', name: 'Uova', group: 'Impasto' }),
					line({ id: 'zucchero', name: 'Zucchero', group: 'Crema' }),
					line({ id: 'burro', name: 'Burro', group: 'Impasto' })
				]
			});
			// The shopping list sheet also names the ingredients: look for the links of the lines.
			inOrder(text, [
				'<h3 class="group">Impasto</h3>',
				'<a href="/ingredienti/farina">Farina</a>',
				'<a href="/ingredienti/uova">Uova</a>',
				'<h3 class="group">Crema</h3>',
				'<a href="/ingredienti/zucchero">Zucchero</a>',
				'<h3 class="group">Impasto</h3> <ul class="ingredients"><li><a href="/ingredienti/burro"'
			]);
			expect(all(text, /<h3[^>]*>([^<]*)<\/h3>/g)).toEqual(['Impasto', 'Crema', 'Impasto']);
		});

		it('shows the same ingredient in two groups with its own quantity', () => {
			const text = body({
				ingredients: [
					line({ id: 'uova', name: 'Uova', quantity: 2, group: 'Impasto' }),
					line({ id: 'uova', name: 'Uova', quantity: 1, group: 'Crema' })
				]
			});
			expect(text).toMatch(/Impasto<\/h3>.*Uova.*>2<.*Crema<\/h3>.*Uova.*>1</s);
			expect(text.match(/href="\/ingredienti\/uova"/g)).toHaveLength(2);
		});

		it('shows the same ingredient on two lines', () => {
			const text = body({
				ingredients: [line({ id: 'aglio', name: 'Aglio' }), line({ id: 'aglio', name: 'Aglio' })]
			});
			expect(text.match(/href="\/ingredienti\/aglio"/g)).toHaveLength(2);
		});

		it('sorts the lines by name inside each group', () => {
			const text = body({
				ingredients: [
					line({ id: 'zucchero', name: 'Zucchero', group: 'Impasto' }),
					line({ id: 'farina', name: 'Farina', group: 'Impasto' }),
					line({ id: 'burro', name: 'Burro', group: 'Impasto' }),
					line({ id: 'vaniglia', name: 'Vaniglia', group: 'Crema' }),
					line({ id: 'uova', name: 'Uova', group: 'Crema' })
				]
			});
			expect(names(text)).toEqual(['Burro', 'Farina', 'Zucchero', 'Uova', 'Vaniglia']);
			inOrder(text, ['<h3 class="group">Impasto</h3>', '<h3 class="group">Crema</h3>']);
		});

		it('keeps the groups in the order written', () => {
			const text = body({
				ingredients: [
					line({ id: 'sale', name: 'Sale', group: 'Salsa' }),
					line({ id: 'aglio', name: 'Aglio', group: 'Base' })
				]
			});
			inOrder(text, ['<h3 class="group">Salsa</h3>', '<h3 class="group">Base</h3>']);
			expect(names(text)).toEqual(['Sale', 'Aglio']);
		});

		it('sorts each run of a group that comes back after another on its own', () => {
			const text = body({
				ingredients: [
					line({ id: 'uova', name: 'Uova', group: 'Impasto' }),
					line({ id: 'burro', name: 'Burro', group: 'Impasto' }),
					line({ id: 'sale', name: 'Sale', group: 'Crema' }),
					line({ id: 'farina', name: 'Farina', group: 'Impasto' }),
					line({ id: 'aglio', name: 'Aglio', group: 'Impasto' })
				]
			});
			expect(names(text)).toEqual(['Burro', 'Uova', 'Sale', 'Aglio', 'Farina']);
			expect(all(text, /<h3[^>]*>([^<]*)<\/h3>/g)).toEqual(['Impasto', 'Crema', 'Impasto']);
		});

		it('keeps each sorted line with its own quantity, unit and note', () => {
			const text = body({
				ingredients: [
					line({ id: 'uova', name: 'Uova', quantity: 2, note: 'sbattute', group: 'Impasto' }),
					line({
						id: 'aglio',
						name: 'Aglio',
						quantity: 6,
						unit: { name: 'spicchio', plural: 'spicchi' },
						group: 'Impasto'
					})
				]
			});
			expect(names(text)).toEqual(['Aglio', 'Uova']);
			expect(lines(text)).toEqual(['6 spicchi', '2 sbattute']);
		});

		it('sorts the lines by name without groups, with no subheading', () => {
			const text = body({
				ingredients: [line({ id: 'sale', name: 'Sale' }), line({ id: 'aglio', name: 'Aglio' })]
			});
			expect(names(text)).toEqual(['Aglio', 'Sale']);
			expect(text).not.toContain('<h3');
		});

		it('keeps the order written for the same ingredient twice without groups', () => {
			const text = body({
				ingredients: [
					line({ id: 'uova', name: 'Uova', quantity: 2 }),
					line({ id: 'aglio', name: 'Aglio', quantity: 1 }),
					line({ id: 'uova', name: 'Uova', quantity: 3 })
				]
			});
			expect(names(text)).toEqual(['Aglio', 'Uova', 'Uova']);
			expect(lines(text)).toEqual(['1', '2', '3']);
		});
	});

	describe('shopping list', () => {
		const sheet = (text: string) =>
			text.match(/<section id="shopping-list".*?<\/section>/s)?.[0] ?? '';
		/** The rows of the sheet as text: name and amount, with the space that separates them. */
		const rows = (text: string) =>
			all(sheet(text), /<li>([\s\S]*?)<\/li>/g).map((l) =>
				l
					.replace(/<[^>]+>/g, '')
					.replace(/\s+/g, ' ')
					.trim()
			);
		const grams = { unit: { name: 'g', plural: null } };

		it('has the button under the heading, before the first group, and the sheet', () => {
			const text = body({
				ingredients: [
					line({ id: 'farina', name: 'Farina', group: 'Impasto' }),
					line({ id: 'zucchero', name: 'Zucchero', group: 'Crema' })
				]
			});
			expect(text).toMatch(
				/<button type="button" popovertarget="shopping-list">\s*<span aria-hidden="true">🛒<\/span> Lista della spesa\s*<\/button>/
			);
			inOrder(text, [
				'Ingredienti',
				'Lista della spesa</button>',
				'<section id="shopping-list"',
				'<h3 class="group">Impasto</h3>'
			]);
		});

		it('has neither the button nor the sheet without groups, or with step groups only', () => {
			for (const changes of [
				{ ingredients: [line(), line({ id: 'uova', name: 'Uova' })] },
				{ steps: grouped(['Impasto', 'Uno'], ['Cottura', 'Due']) }
			]) {
				const text = body(changes);
				expect(text).not.toContain('Lista della spesa');
				expect(text).not.toContain('popover');
			}
		});

		it('has one plain row per ingredient, in order, without groups, notes or links', () => {
			const text = body({
				ingredients: [
					line({ id: 'farina', name: 'Farina', group: 'Impasto', note: 'setacciata' }),
					line({ id: 'uova', name: 'Uova', group: 'Impasto' }),
					line({ id: 'zucchero', name: 'Zucchero', group: 'Crema' }),
					line({ id: 'uova', name: 'Uova', group: 'Crema' })
				]
			});
			expect(rows(text)).toEqual(['Farina', 'Uova', 'Zucchero']);
			expect(sheet(text)).not.toMatch(/<a |Impasto|Crema|setacciata/);
		});

		it('leaves the steps and the shopping rows in the order written', () => {
			const text = body({
				ingredients: [
					line({ id: 'zucchero', name: 'Zucchero', group: 'Impasto' }),
					line({ id: 'farina', name: 'Farina', group: 'Impasto' }),
					line({ id: 'sale', name: 'Sale', group: 'Crema' })
				],
				steps: grouped(['Cottura', 'Uno'], ['Impasto', 'Due'])
			});
			expect(rows(text)).toEqual(['Zucchero', 'Farina', 'Sale']);
			inOrder(text, ['<strong>Cottura</strong>', '<li>Uno', '<strong>Impasto</strong>', '<li>Due']);
		});

		it('shows the amounts at the servings of the recipe on the server', () => {
			const text = body({
				servings: 4,
				ingredients: [
					line({ id: 'farina', name: 'Farina', quantity: 200, group: 'Impasto', ...grams }),
					line({ id: 'farina', name: 'Farina', quantity: 200, group: 'Crema', ...grams })
				]
			});
			expect(rows(text)).toEqual(['Farina 400 g']);
		});

		it('closes with ✕ and light dismiss: a popover with a close button that hides it', () => {
			const text = body({ ingredients: [line({ group: 'Impasto' })] });
			expect(text).toContain(
				'<section id="shopping-list" popover="" aria-labelledby="shopping-list-title">'
			);
			expect(text).toContain('<h2 id="shopping-list-title">Lista della spesa</h2>');
			const close = text.match(/<button[^>]*aria-label="Chiudi la lista della spesa"[^>]*>/)?.[0];
			expect(close).toContain('popovertarget="shopping-list"');
			expect(close).toContain('popovertargetaction="hide"');
			expect(text).toContain('<span aria-hidden="true">✕</span>');
		});

		it('draws the sheet in CSS: ruled lines, holes by mask, torn edge by clip-path', () => {
			const style = readFileSync('src/routes/ricette/[id]/+page.svelte', 'utf8').match(
				/<style>([\s\S]*)<\/style>/
			)?.[1];
			expect(style).toMatch(/repeating-linear-gradient/);
			expect(style).toMatch(/mask-image/);
			expect(style).toMatch(/clip-path: polygon/);
			expect(style).toMatch(/max-height: 80dvh/);
			expect(style).toMatch(/overflow-y: auto/);
			expect(style).not.toMatch(/url\(|#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
			expect(style).not.toMatch(/transition|animation/);
		});

		it('defines the texts once, in labels.ts, and the quantity formatting once', () => {
			const holders = readdirSync('src', { recursive: true })
				.map(String)
				.filter((f) => /\.(ts|svelte)$/.test(f) && !/\.test\.ts$/.test(f))
				.filter((f) => /Lista della spesa/.test(readFileSync(`src/${f}`, 'utf8')));
			expect(holders).toEqual(['lib/labels.ts']);
			const page = readFileSync('src/routes/ricette/[id]/+page.svelte', 'utf8');
			expect(page).not.toMatch(/formatQuantity|unitText|roundQuantity/);
		});
	});

	describe('servings control', () => {
		it('is rendered with the servings and the quantities of the recipe', () => {
			const text = body({
				ingredients: [line({ quantity: 500, unit: { name: 'g', plural: null } })]
			});
			expect(text).toMatch(/<label for="servings">Persone<\/label>/);
			expect(text).toMatch(/<input[^>]*value="4"/);
			expect(text).toContain('aria-label="Una persona in meno"');
			expect(text).toContain('aria-label="Una persona in più"');
			expect(lines(text)).toEqual(['500 g']);
		});

		it('disables "−" at 1 serving and "+" at 99', () => {
			const minus = (t: string) => t.match(/<button[^>]*in meno"[^>]*>/)![0];
			const plus = (t: string) => t.match(/<button[^>]*in più"[^>]*>/)![0];
			const one = body({ servings: 1 });
			expect(minus(one)).toContain('disabled');
			expect(plus(one)).not.toContain('disabled');
			const many = body({ servings: 99 });
			expect(plus(many)).toContain('disabled');
			expect(minus(many)).not.toContain('disabled');
		});
	});

	it('shows the tools in order, or no heading', () => {
		inOrder(body({ tools: ['Pentola', 'Forno'] }), ['Strumenti', 'Pentola', 'Forno']);
		expect(body()).not.toContain('Strumenti');
	});

	it('shows the steps as a numbered list in order', () => {
		const text = body({ steps: steps('Bollire l’acqua.', 'Scolare la pasta.') });
		expect(text).toMatch(/<ol[^>]*>\s*<li>Bollire l’acqua\.<\/li>\s*<li>Scolare la pasta\.<\/li>/);
		expect(text).toContain('Procedimento');
		expect(text.match(/<ol/g)).toHaveLength(1);
		expect(text).not.toContain('<strong>');
	});

	it('shows a step group name in bold only where it changes, numbering continuous', () => {
		const text = body({
			steps: grouped(
				['Impasto', 'Uno'],
				['Impasto', 'Due'],
				['Cottura', 'Tre'],
				['Impasto', 'Quattro']
			)
		});
		inOrder(text, [
			'<strong>Impasto</strong>',
			'<li>Uno',
			'<li>Due',
			'<strong>Cottura</strong>',
			'<li>Tre',
			'<strong>Impasto</strong></p> <ol class="steps" start="4"><li>Quattro'
		]);
		expect(all(text, /<strong>([^<]*)<\/strong>/g)).toEqual(['Impasto', 'Cottura', 'Impasto']);
		expect(all(text, /<ol class="steps" start="(\d+)"/g)).toEqual(['1', '3', '4']);
	});

	it('shows the texts of the content as text', () => {
		const text = body({
			title: 'Pane & <burro>',
			description: '<b>buono</b>',
			steps: grouped(['<b>Cottura</b>', 'Mescolare <i>piano</i>']),
			ingredients: [line({ note: 'a <cubetti>', group: 'Per la <crema>' })]
		});
		for (const raw of ['<burro>', '<b>', '<i>', '<cubetti>', '<crema>']) {
			expect(text).not.toContain(raw);
		}
		for (const escaped of [
			'Pane &amp; &lt;burro>',
			'&lt;b>buono',
			'&lt;i>piano',
			'a &lt;cubetti>',
			'<strong>&lt;b>Cottura&lt;/b></strong>',
			'Per la &lt;crema></h3>'
		]) {
			expect(text).toContain(escaped);
		}
	});
});
