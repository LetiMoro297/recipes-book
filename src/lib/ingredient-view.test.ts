import { describe, expect, it } from 'vitest';
import {
	allergenTexts,
	costLevel,
	orderAllergens,
	seasonCells,
	visibleOrigin
} from './ingredient-view.ts';

describe('visibleOrigin', () => {
	it('puts Italy first', () => {
		expect(visibleOrigin(['ES', 'IT'])).toEqual({ codes: ['IT', 'ES'], more: false });
	});

	it('keeps the written order without Italy', () => {
		expect(visibleOrigin(['FR', 'ES'])).toEqual({ codes: ['FR', 'ES'], more: false });
	});

	it('shows three countries and "more" when there are more', () => {
		expect(visibleOrigin(['FR', 'ES', 'DE', 'IT', 'PT'])).toEqual({
			codes: ['IT', 'FR', 'ES'],
			more: true
		});
	});

	it('shows exactly three without "more"', () => {
		expect(visibleOrigin(['FR', 'ES', 'DE'])).toEqual({ codes: ['FR', 'ES', 'DE'], more: false });
	});
});

describe('seasonCells', () => {
	it('has 12 cells in calendar order with the season months marked', () => {
		const cells = seasonCells([6, 7, 8]);
		expect(cells.map((c) => c.initial).join('')).toBe('GFMAMGLASOND');
		expect(cells.map((c) => c.name)[5]).toBe('giugno');
		expect(cells.filter((c) => c.inSeason).map((c) => c.month)).toEqual([6, 7, 8]);
	});

	it('marks every month for no months, like for all twelve', () => {
		const all = seasonCells([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
		expect(seasonCells([])).toEqual(all);
		expect(all.every((c) => c.inSeason)).toBe(true);
	});

	it('ignores the order the months are written in', () => {
		const cells = seasonCells([12, 1]);
		expect(cells.map((c) => c.month)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
		expect(cells.filter((c) => c.inSeason).map((c) => c.name)).toEqual(['gennaio', 'dicembre']);
	});
});

it('gives the cost level', () => {
	expect([costLevel('low'), costLevel('medium'), costLevel('high')]).toEqual([1, 2, 3]);
});

it('shows listed allergens even if declared without, else why there are none', () => {
	expect(allergenTexts({ allergens: ['milk'], noAllergens: true })).toEqual(['Latte']);
	expect(allergenTexts({ allergens: [], noAllergens: true })).toEqual(['Nessuno']);
	expect(allergenTexts({ allergens: [], noAllergens: false })).toEqual(['non indicato']);
});

it('orders the allergens as the EU list', () => {
	expect(orderAllergens(['milk', 'gluten', 'eggs'])).toEqual(['gluten', 'eggs', 'milk']);
});
