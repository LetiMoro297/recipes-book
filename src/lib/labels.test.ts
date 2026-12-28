import { describe, expect, it } from 'vitest';
import { allergens, costs, countryCodes } from './content-codes.ts';
import {
	allergenLabels,
	costLabels,
	countryFlag,
	countryName,
	dietLabel,
	incompleteAllergensLabel,
	monthName,
	monthNames,
	noAllergensLabel,
	unstatedAllergensLabel
} from './labels.ts';

describe('labels', () => {
	it('has a text for every code', () => {
		expect(Object.keys(costLabels).sort()).toEqual([...costs].sort());
		expect(Object.keys(allergenLabels).sort()).toEqual([...allergens].sort());
		expect(Object.values(allergenLabels)).toHaveLength(14);
		expect(dietLabel('vegan', 'm')).toBeDefined();
		expect(dietLabel('vegetarian', 'm')).toBeDefined();
		expect(new Set(monthNames).size).toBe(12);
	});

	it('gives the diet in both forms, and nothing for none', () => {
		expect([
			dietLabel('vegan', 'm'),
			dietLabel('vegan', 'f'),
			dietLabel('vegetarian', 'm'),
			dietLabel('vegetarian', 'f')
		]).toEqual(['vegano', 'vegana', 'vegetariano', 'vegetariana']);
		expect(dietLabel('none', 'm')).toBeUndefined();
		expect(dietLabel('none', 'f')).toBeUndefined();
	});

	it('has the texts', () => {
		expect(costLabels.medium).toBe('Costo medio');
		expect(allergenLabels.nuts).toBe('Frutta a guscio');
		expect(allergenLabels.sulphites).toBe('Anidride solforosa e solfiti');
		expect(monthName(1)).toBe('gennaio');
		expect(monthName(12)).toBe('dicembre');
		expect([noAllergensLabel, unstatedAllergensLabel]).toEqual(['Nessuno', 'non indicato']);
		expect(incompleteAllergensLabel(['Pasta', 'Uova'])).toBe(
			'Allergeni incompleti: non indicati per Pasta, Uova.'
		);
	});
});

describe('countries', () => {
	it('names them in Italian', () => {
		expect(['IT', 'FR', 'US', 'GB'].map((c) => countryName(c as 'IT'))).toEqual([
			'Italia',
			'Francia',
			'Stati Uniti',
			'Regno Unito'
		]);
	});

	it('has the flag emoji', () => {
		expect(countryFlag('IT')).toBe('🇮🇹');
		expect(countryFlag('FR')).toBe('🇫🇷');
	});

	it('names every code', () => {
		expect(countryCodes).toHaveLength(249);
		for (const code of countryCodes) expect(countryName(code), code).toBeTruthy();
		expect(countryName('IT')).not.toBe('IT');
	});
});
