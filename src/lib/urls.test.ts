import { describe, expect, it } from 'vitest';
import {
	cardIndexPath,
	cardPath,
	ingredientPath,
	ingredientsPath,
	photoPath,
	recipePath
} from './urls.ts';

describe('urls', () => {
	it('builds the page paths', () => {
		expect(recipePath('pasta-aglio-olio')).toBe('/ricette/pasta-aglio-olio');
		expect(ingredientPath('aglio')).toBe('/ingredienti/aglio');
		expect(cardPath('pasta-aglio-olio')).toBe('/schedario#pasta-aglio-olio');
		expect(cardIndexPath).toBe('/schedario');
		expect(ingredientsPath).toBe('/ingredienti');
	});

	it('gives the photo path of an item with a photo', () => {
		expect(photoPath('recipes', { id: 'pasta', photo: 'pasta.jpg' })).toBe('/foto/ricette/pasta');
		expect(photoPath('ingredients', { id: 'aglio', photo: 'aglio.png' })).toBe(
			'/foto/ingredienti/aglio'
		);
	});

	it('gives nothing for an item without a photo', () => {
		expect(photoPath('recipes', { id: 'torta', photo: null })).toBeUndefined();
		expect(photoPath('recipes', { id: 'torta' })).toBeUndefined();
	});
});
