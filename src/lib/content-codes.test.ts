import { describe, expect, it } from 'vitest';
import { allergens, costs, diets } from './content-codes.ts';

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
});
