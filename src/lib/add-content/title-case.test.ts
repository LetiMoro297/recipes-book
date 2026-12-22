import { describe, expect, it } from 'vitest';
import { titleCase } from './title-case.ts';

describe('recipe title casing', () => {
	it.each([
		['torta al limone', 'Torta al limone'],
		['Torta al limone', 'Torta al limone'],
		['éclair al caffè', 'Éclair al caffè']
	])('capitalises the initial of %s, with no suggestion', (title, kept) => {
		expect(titleCase(title)).toEqual({ kept });
	});

	it.each([
		['"Quattro" formaggi', '"Quattro" formaggi'],
		['"quattro" formaggi', '"Quattro" formaggi'],
		["'ndujata", "'Ndujata"],
		['(quasi) tiramisù', '(Quasi) tiramisù'],
		['4 formaggi', '4 Formaggi'],
		['4 Formaggi', '4 Formaggi']
	])('capitalises the first letter of %s, with no suggestion', (title, kept) => {
		expect(titleCase(title)).toEqual({ kept });
	});

	it.each([
		['torta Sacher', 'Torta Sacher', 'Torta sacher'],
		['Torta al Cioccolato', 'Torta al Cioccolato', 'Torta al cioccolato'],
		['TORTA AL LIMONE', 'TORTA AL LIMONE', 'Torta al limone'],
		["Pasta all'Amatriciana", "Pasta all'Amatriciana", "Pasta all'amatriciana"]
	])('suggests the lower case title for %s', (title, kept, suggested) => {
		expect(titleCase(title)).toEqual({ kept, suggested });
	});
});
