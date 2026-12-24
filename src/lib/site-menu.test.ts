import { expect, it } from 'vitest';
import { currentEntry } from './site-menu.ts';

it('finds the current entry from the path', () => {
	const current = (path: string) => currentEntry(path)?.label;
	expect(current('/schedario')).toBe('Ricette');
	expect(current('/ingredienti')).toBe('Ingredienti');
	expect(current('/utenti')).toBe('Gestione utenti');
	for (const path of [
		'/',
		'/aggiungi',
		'/ingredienti/aglio',
		'/ricette/pasta-aglio-olio',
		'/schedario/x',
		'/aggiungi/ricetta'
	])
		expect(current(path), path).toBeUndefined();
});
