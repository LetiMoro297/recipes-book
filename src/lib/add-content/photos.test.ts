import { expect, it } from 'vitest';
import { photoSlots, photosCountError } from './photos.ts';

it('names and labels the photo of the item and of each new ingredient', () => {
	expect(photoSlots('ingredient', [])).toEqual([
		{ entry: 'photo', label: "Foto dell'ingrediente" }
	]);
	expect(photoSlots('recipe', [{ id: 'peperoncino', name: 'Peperoncino' }])).toEqual([
		{ entry: 'photo', label: 'Foto della ricetta' },
		{ entry: 'photo:peperoncino', label: 'Foto di "Peperoncino"', id: 'peperoncino' }
	]);
});

it('accepts 20 photos and refuses 21', () => {
	expect(photosCountError(20)).toBeUndefined();
	expect(photosCountError(21)).toBe('Troppe foto: al massimo 20 per volta.');
});
