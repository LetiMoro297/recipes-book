import { render } from 'svelte/server';
import { expect, it } from 'vitest';
import IngredientCard from './IngredientCard.svelte';
import type { IngredientCardData } from './server/catalog.ts';

const base: IngredientCardData = {
	id: 'burro',
	name: 'Burro',
	categoryName: 'Latticini',
	diet: 'vegetarian',
	cost: 'medium',
	photo: 'burro.jpg',
	allergens: ['milk'],
	noAllergens: false
};

const body = (changes: Partial<IngredientCardData> = {}) =>
	render(IngredientCard, { props: { ingredient: { ...base, ...changes }, contentRem: 32 } })
		.body.replace(/<!--.*?-->/g, '')
		.replace(/ ?svelte-\w+/g, '')
		.replace(/class=" +/g, 'class="')
		.replace(/ class=""/g, '');

it('shows the parts of a full ingredient in order, and nothing else of it', () => {
	// The other data of the ingredient page: the card ignores what it is not given.
	const ingredient = {
		...base,
		description: 'Panna sbattuta.',
		months: [5],
		origin: ['IT'],
		recipes: [{ id: 'torta', title: 'Torta' }]
	};
	const text = body(ingredient);
	const parts = [
		'<h2 id="ingredient-card-title">Burro</h2>',
		'<img src="/foto/ingredienti/burro" alt="Burro"',
		'Latticini',
		'Vegetariano',
		'Costo medio',
		'Allergeni',
		'Latte',
		'href="/ingredienti/burro"',
		'Vai all\'ingrediente <span aria-hidden="true">→</span>'
	];
	const at = parts.map((part) => text.indexOf(part));
	expect(at, parts.join(' < ')).not.toContain(-1);
	expect(at).toEqual([...at].sort((a, b) => a - b));
	for (const absent of ['Panna', 'maggio', 'Origine', 'Italia', 'Torta'])
		expect(text).not.toContain(absent);
});

it('leaves out the parts without data', () => {
	const text = body({ diet: 'none', photo: null, allergens: [], noAllergens: true });
	for (const absent of ['<img', '<svg', 'badge']) expect(text).not.toContain(absent);
	expect(text).toMatch(/Allergeni<\/span>\s*<ul>\s*<li>Nessuno<\/li>/);
});

it('says when the allergens are not stated', () => {
	expect(body({ allergens: [] })).toMatch(/Allergeni<\/span>\s*<ul>\s*<li>non indicato<\/li>/);
});

it('is a region labelled by the name, in the colours of its diet', () => {
	expect(body()).toMatch(
		/^<section id="ingredient-card" class="card beside" data-diet="vegetarian" tabindex="-1" aria-labelledby="ingredient-card-title"/
	);
});
