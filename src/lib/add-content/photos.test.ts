import { expect, it } from 'vitest';
import { photoSlots, photosSizeError } from './photos.ts';

it('names and labels the photo of the item and of each new ingredient', () => {
	expect(photoSlots('ingredient', [])).toEqual([
		{ entry: 'photo', label: "Foto dell'ingrediente" }
	]);
	expect(photoSlots('recipe', [{ id: 'peperoncino', name: 'Peperoncino' }])).toEqual([
		{ entry: 'photo', label: 'Foto della ricetta' },
		{ entry: 'photo:peperoncino', label: 'Foto di "Peperoncino"', id: 'peperoncino' }
	]);
});

it('accepts photos of 100 MB in total and refuses one byte more', () => {
	expect(photosSizeError([])).toBeUndefined();
	expect(photosSizeError([{ size: 60_000_000 }, { size: 40_000_000 }])).toBeUndefined();
	expect(photosSizeError([{ size: 60_000_000 }, { size: 40_000_001 }])).toBe(
		'Le foto pesano troppo: al massimo 100 MB in tutto.'
	);
});
