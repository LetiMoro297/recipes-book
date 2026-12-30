import { describe, expect, it } from 'vitest';
import { params } from '../params.ts';
import {
	addEntryPath,
	addFlowPath,
	addPath,
	addScreenPath,
	cardIndexPath,
	cardPath,
	editEntryPath,
	editFlowPath,
	editScreenPath,
	ingredientPath,
	ingredientsPath,
	itemPath,
	listEntryPath,
	parentPath,
	photoPath,
	recipePath
} from './urls.ts';

describe('urls', () => {
	it('goes one level up from each address', () => {
		expect(
			[
				'/ricette/pasta-aglio-olio',
				'/ingredienti/aglio',
				'/aggiungi/ricetta/title',
				'/aggiungi/ricetta/ingredients/1/quantity',
				'/aggiungi/ingrediente/riepilogo',
				'/schedario',
				'/ingredienti',
				'/aggiungi'
			].map(parentPath)
		).toEqual(['/schedario', '/ingredienti', '/aggiungi', '/aggiungi', '/aggiungi', '/', '/', '/']);
	});

	it('goes from an edit to the item edited', () => {
		expect(
			[
				'/modifica/ricetta/torta/riepilogo',
				'/modifica/ricetta/torta/ingredients/1/quantity',
				'/modifica/ingrediente/aglio/name',
				'/modifica/piatto/aglio/name'
			].map(parentPath)
		).toEqual(['/ricette/torta', '/ricette/torta', '/ingredienti/aglio', '/']);
	});

	it('goes from a list entry to the management page', () => {
		expect(['/gestione/unita/cucchiaio', '/gestione'].map(parentPath)).toEqual(['/gestione', '/']);
	});

	it('builds the path of a list entry and matches the list words only', () => {
		expect(listEntryPath('units', 'cucchiaio')).toBe('/gestione/unita/cucchiaio');
		const ok = (word: string) => !('issues' in params.entryList['~standard'].validate(word));
		expect(['portate', 'categorie', 'unita', 'strumenti', 'units', 'altro', ''].map(ok)).toEqual([
			true,
			true,
			true,
			true,
			false,
			false,
			false
		]);
	});

	it('builds the paths of editing content', () => {
		expect(editFlowPath('recipe', 'torta')).toBe('/modifica/ricetta/torta');
		expect(editScreenPath('recipe', 'torta', 'title')).toBe('/modifica/ricetta/torta/title');
		expect(editEntryPath('recipe', 'torta', 'steps', 1, 'text')).toBe(
			'/modifica/ricetta/torta/steps/1/text'
		);
	});

	it('builds the paths of editing an ingredient, and the page of each kind', () => {
		expect(editFlowPath('ingredient', 'aglio')).toBe('/modifica/ingrediente/aglio');
		expect(editScreenPath('ingredient', 'aglio', 'name')).toBe('/modifica/ingrediente/aglio/name');
		expect([itemPath('recipe', 'torta'), itemPath('ingredient', 'aglio')]).toEqual([
			'/ricette/torta',
			'/ingredienti/aglio'
		]);
	});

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

	it('builds the paths of adding content', () => {
		expect(addPath).toBe('/aggiungi');
		expect(addFlowPath('recipe')).toBe('/aggiungi/ricetta');
		expect(addFlowPath('ingredient')).toBe('/aggiungi/ingrediente');
		expect(addScreenPath('recipe', 'prep_minutes')).toBe('/aggiungi/ricetta/prep_minutes');
	});

	it('builds the paths of list entries', () => {
		expect(addEntryPath('recipe', 'ingredients', 2, 'quantity')).toBe(
			'/aggiungi/ricetta/ingredients/2/quantity'
		);
		expect(addEntryPath('recipe', 'steps', 1, 'text')).toBe('/aggiungi/ricetta/steps/1/text');
	});

	it('matches entry numbers only', () => {
		const ok = (word: string) => !('issues' in params.entryNumber['~standard'].validate(word));
		expect(['1', '12', '999', '0', '01', '1000', '-1', 'x', ''].map(ok)).toEqual([
			true,
			true,
			true,
			false,
			false,
			false,
			false,
			false,
			false
		]);
	});

	it('matches the kind words only', () => {
		const ok = (word: string) => !('issues' in params.addKind['~standard'].validate(word));
		expect(['ricetta', 'ingrediente', 'recipe', ''].map(ok)).toEqual([true, true, false, false]);
	});
});
