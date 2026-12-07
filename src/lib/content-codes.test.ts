import { describe, expect, it } from 'vitest';
import { allergens, costs, countryCodes, diets } from './content-codes.ts';

describe('content codes', () => {
	it('has the agreed cost and diet values', () => {
		expect(costs).toEqual(['low', 'medium', 'high']);
		expect(diets).toEqual(['vegan', 'vegetarian', 'none']);
	});

	it('has the 14 distinct EU allergens', () => {
		expect(allergens).toHaveLength(14);
		expect(new Set(allergens).size).toBe(14);
		expect([...allergens].sort()).toEqual(
			[
				'gluten',
				'crustaceans',
				'eggs',
				'fish',
				'peanuts',
				'soy',
				'milk',
				'nuts',
				'celery',
				'mustard',
				'sesame',
				'sulphites',
				'lupin',
				'molluscs'
			].sort()
		);
	});

	it('has the 249 distinct ISO 3166-1 alpha-2 country codes', () => {
		expect(countryCodes).toHaveLength(249);
		expect(new Set(countryCodes).size).toBe(249);
		for (const code of countryCodes) expect(code).toMatch(/^[A-Z]{2}$/);
		for (const code of ['IT', 'FR', 'GB', 'NO']) expect(countryCodes).toContain(code);
		for (const code of ['XX', 'UK']) expect(countryCodes).not.toContain(code);
	});
});
