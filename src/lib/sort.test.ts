import { expect, it } from 'vitest';
import { byName } from './sort.ts';

const sorted = (names: string[]) =>
	names
		.map((name) => ({ id: name, name }))
		.sort(byName)
		.map((i) => i.name);

it('ignores case and sorts accents with their base letter', () => {
	expect(sorted(['Zucca', 'banana', 'Aglio', 'àcini'])).toEqual([
		'àcini',
		'Aglio',
		'banana',
		'Zucca'
	]);
});

it('orders names equal ignoring case by id', () => {
	const items = [
		{ id: 'b', name: 'Torta' },
		{ id: 'a', name: 'torta' }
	];
	expect(items.sort(byName).map((i) => i.id)).toEqual(['a', 'b']);
});
