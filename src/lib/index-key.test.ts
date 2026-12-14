import { describe, expect, it } from 'vitest';
import { indexKey, indexLetter } from './index-key.ts';

describe('indexKey', () => {
	it('is the index title when given', () => {
		expect(indexKey('Pasta aglio e olio', 'aglio e olio')).toBe('aglio e olio');
	});

	it('is the title when there is no index title', () => {
		expect(indexKey('Zuppa di farro')).toBe('Zuppa di farro');
		expect(indexKey('Zuppa di farro', null)).toBe('Zuppa di farro');
	});
});

describe('indexLetter', () => {
	it('is the capital first letter of the key', () => {
		expect(indexLetter('aglio e olio')).toBe('A');
		expect(indexLetter('Zuppa di farro')).toBe('Z');
		expect(indexLetter('Risotto')).toBe('R');
	});

	it('folds accents to the base letter', () => {
		expect(indexLetter('Éclair al caffè')).toBe('E');
		expect(indexLetter('Ópera')).toBe('O');
		expect(indexLetter('Quattro formaggi')).toBe('Q');
	});

	it('is undefined when the first character is not A–Z', () => {
		for (const key of [
			'4 formaggi',
			'«Carbonara» della nonna',
			'(Quasi) carbonara',
			"'Nduja e patate",
			'Œufs en meurette'
		]) {
			expect(indexLetter(key), key).toBeUndefined();
		}
	});
});
