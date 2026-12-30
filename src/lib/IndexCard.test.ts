import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import IndexCard from './IndexCard.svelte';
import { cardIngredients } from './card-index.ts';
import type { Card } from './server/catalog.ts';

const base: Card = {
	id: 'pasta-aglio-olio',
	title: 'Pasta aglio e olio',
	indexTitle: 'aglio e olio',
	diet: 'vegan',
	photo: null,
	courseName: 'Primo',
	prepMinutes: 15,
	cookMinutes: null,
	difficulty: 2,
	tools: [],
	allergens: [],
	unstatedAllergens: [],
	missingIngredients: [],
	ingredients: [{ id: 'pasta', name: 'Pasta' }]
};

/** The card without comments and without the scoping classes of Svelte. */
const body = (changes: Partial<Card> = {}) =>
	render(IndexCard, { props: { card: { ...base, ...changes } } })
		.body.replace(/<!--.*?-->/g, '')
		.replace(/ ?svelte-\w+/g, '')
		.replace(/class=" +/g, 'class="')
		.replace(/ class=""/g, '')
		.replace(/ data-ingredient-name=""/g, '');
const all = (text: string, pattern: RegExp) => [...text.matchAll(pattern)].map((m) => m[1]);
const inOrder = (text: string, parts: string[]) => {
	const at = parts.map((p) => text.indexOf(p));
	expect(at, parts.join(' < ')).not.toContain(-1);
	expect(at).toEqual([...at].sort((a, b) => a - b));
};

describe('index card', () => {
	it('is marked, with a triangle beside the allergens, when an ingredient is missing', () => {
		const text = body({ missingIngredients: ['Pasta'] });
		expect(text).toContain('data-missing=""');
		inOrder(text, ['Allergeni</span>', 'aria-label="Può essere incompleto']);
		expect(body()).not.toMatch(/data-missing|Allergeni|Può essere/);
	});

	it('shows every part in order', () => {
		inOrder(
			body({
				photo: 'p.jpg',
				cookMinutes: 20,
				tools: ['Pentola', 'Forno'],
				allergens: ['milk'],
				ingredients: [
					{ id: 'aglio', name: 'Aglio' },
					{ id: 'pasta', name: 'Pasta' }
				]
			}),
			[
				'<h2 id="card-title">Pasta aglio e olio</h2>',
				'<img src="/foto/ricette/pasta-aglio-olio" alt="Pasta aglio e olio"',
				'Ingredienti',
				'Preparazione',
				'Cottura',
				'Strumenti',
				'Difficoltà',
				'Primo',
				'Allergeni',
				'Vai alla ricetta'
			]
		);
	});

	it('lists each ingredient once, linked, without quantities', () => {
		const text = body({
			// The lines of the recipe, as `listCards` turns them into card ingredients.
			ingredients: cardIngredients([
				{ id: 'aglio', name: 'Aglio' },
				{ id: 'pasta', name: 'Pasta' },
				{ id: 'aglio', name: 'Aglio' }
			])
		});
		expect(all(text, /<li>\s*<a href="(\/ingredienti\/[^"]+)">([^<]+)<\/a>\s*<\/li>/g)).toEqual([
			'/ingredienti/aglio',
			'/ingredienti/pasta'
		]);
		expect(text).toMatch(
			/<a href="\/ingredienti\/aglio">Aglio<\/a>\s*<\/li>\s*<li>\s*<a href="\/ingredienti\/pasta">Pasta<\/a>/
		);
		for (const absent of ['500', 'spicchi', 'tritato', ' g<']) expect(text).not.toContain(absent);
	});

	it('shows the times and the difficulty', () => {
		const text = body({ prepMinutes: 15, cookMinutes: 90, difficulty: 3 });
		expect(text).toMatch(/Preparazione<\/span>\s*<span>15 min/);
		expect(text).toMatch(/Cottura<\/span>\s*<span>1 h 30 min/);
		expect(text.match(/<svg[^>]*class="on"/g)).toHaveLength(3);
		expect(text.match(/<svg[^>]*viewBox="0 0 24 24"/g)).toHaveLength(5);
		expect(text).toContain('Difficoltà 3 su 5');
		expect(body({ cookMinutes: 0 })).toMatch(/Cottura<\/span>\s*<span>0 min/);
	});

	it('leaves out the parts without data', () => {
		const text = body();
		expect(text).not.toContain('<img');
		for (const absent of ['Cottura', 'Strumenti', 'Allergeni']) expect(text).not.toContain(absent);
	});

	it('shows no servings, source, description, steps or notes', () => {
		// A full recipe as `getRecipe` reads it: the card ignores what it is not given.
		const recipe = {
			...base,
			servings: 4,
			source: 'Nonna Maria',
			description: 'Pasta veloce.',
			steps: ["Bollire l'acqua."],
			notes: 'Si conserva due giorni.'
		};
		const text = render(IndexCard, { props: { card: recipe } }).body;
		for (const absent of [
			'Persone',
			'Nonna Maria',
			'Pasta veloce.',
			'Bollire',
			'Si conserva due giorni.'
		])
			expect(text).not.toContain(absent);
	});

	it('ends with the link to the recipe page', () => {
		expect(body()).toMatch(
			/<a class="recipe" href="\/ricette\/pasta-aglio-olio">Vai alla ricetta <span aria-hidden="true">→<\/span><\/a>\s*<\/article>$/
		);
	});

	it('lists the allergens once, in EU order', () => {
		const text = body({ allergens: ['milk', 'gluten', 'eggs'] });
		expect(all(text, /<li>(Glutine|Uova|Latte)<\/li>/g)).toEqual(['Glutine', 'Uova', 'Latte']);
	});

	it('warns after the allergens when some are not stated', () => {
		const warning = 'Allergeni incompleti: non indicati per Sale.';
		inOrder(body({ allergens: ['milk'], unstatedAllergens: ['Sale'] }), [
			'<li>Latte</li>',
			`<p>${warning}</p>`,
			'Vai alla ricetta'
		]);
		expect(body({ unstatedAllergens: ['Sale'] })).toContain(warning);
		expect(body({ allergens: ['milk'] })).not.toContain('Allergeni incompleti');
	});

	it.each(['vegan', 'vegetarian', 'none'] as const)('carries the diet %s', (diet) => {
		expect(body({ diet })).toMatch(new RegExp(`^<article class="card" data-diet="${diet}"`));
	});

	it('shows the texts of the content as text', () => {
		const text = body({
			title: 'Pane & <burro>',
			courseName: '<b>Primo</b>',
			tools: ['<i>Forno</i>'],
			ingredients: [{ id: 'sale', name: 'Sale <fino>' }]
		});
		for (const raw of ['<burro>', '<b>', '<i>', '<fino>']) expect(text).not.toContain(raw);
		for (const escaped of ['Pane &amp; &lt;burro>', '&lt;b>Primo', '&lt;i>Forno', 'Sale &lt;fino>'])
			expect(text).toContain(escaped);
	});
});
