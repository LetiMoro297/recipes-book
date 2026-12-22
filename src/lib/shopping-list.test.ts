import { describe, expect, it } from 'vitest';
import { shoppingList } from './shopping-list.ts';

type Unit = { name: string; plural: string | null };

const g: Unit = { name: 'g', plural: null };
const cucchiaio: Unit = { name: 'cucchiaio', plural: 'cucchiai' };
const fetta: Unit = { name: 'fetta', plural: 'fette' };
const pizzico: Unit = { name: 'pizzico', plural: null };

/** An ingredient line: the name is the id capitalised. */
const line = (id: string, quantity: number | null = null, unit: Unit | null = null) => ({
	id,
	name: id[0].toUpperCase() + id.slice(1),
	quantity,
	unit
});

/** The rows as text, "Name amount", at `servings` for a recipe of `recipeServings`. */
const rows = (lines: ReturnType<typeof line>[], servings = 2, recipeServings = 2) =>
	shoppingList(lines, servings, recipeServings).map((r) => `${r.name} ${r.amount}`.trim());

describe('shopping list', () => {
	it('has one row per ingredient, in the order of its first line', () => {
		expect(rows([line('farina'), line('uova'), line('zucchero'), line('uova')])).toEqual([
			'Farina',
			'Uova',
			'Zucchero'
		]);
	});

	it('sums the same unit over all groups', () => {
		expect(rows([line('uova', 2), line('uova', 1)])).toEqual(['Uova 3']);
		expect(rows([line('sale', 1, cucchiaio), line('sale', 1, cucchiaio)])).toEqual([
			'Sale 2 cucchiai'
		]);
	});

	it('scales the sum once, so rounding does not add up', () => {
		expect(rows([line('zucchero', 1, g), line('zucchero', 1, g)], 1, 4)).toEqual([
			'Zucchero 0,5 g'
		]);
	});

	it('joins different units, in the order of the first line of each unit', () => {
		expect(rows([line('zucchero', 50, g), line('zucchero', 1, cucchiaio)])).toEqual([
			'Zucchero 50 g + 1 cucchiaio'
		]);
	});

	it('counts a quantity without unit as a unit of its own', () => {
		expect(rows([line('limone', 1), line('limone', 2, fetta)])).toEqual(['Limone 1 + 2 fette']);
	});

	it('lists an ingredient without quantity once, by name', () => {
		expect(rows([line('sale'), line('sale')])).toEqual(['Sale']);
	});

	it('shows only the amounts of the lines that have a quantity', () => {
		expect(rows([line('sale'), line('sale', 1, pizzico)])).toEqual(['Sale 1 pizzico']);
	});

	it('is rescaled to the servings', () => {
		const lines = [line('farina', 200, g), line('farina', 200, g)];
		expect(rows(lines, 2, 4)).toEqual(['Farina 200 g']);
		expect(rows(lines, 6, 4)).toEqual(['Farina 600 g']);
	});
});
