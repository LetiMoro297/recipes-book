import { describe, expect, it } from 'vitest';
import {
	byIndexKey,
	cardIngredients,
	dividerPosition,
	fileCards,
	indexLetters,
	openCardId,
	titleParts
} from './card-index.ts';

const card = (id: string, title: string, indexTitle: string | null = null) => ({
	id,
	title,
	indexTitle
});
/** The ids filed under each letter that has any. */
const filed = (cards: ReturnType<typeof card>[]) =>
	Object.fromEntries(
		fileCards(cards)
			.filter((g) => g.cards.length)
			.map((g) => [g.letter, g.cards.map((c) => c.id)])
	);

describe('fileCards', () => {
	it('gives the 26 letters in order with an empty database', () => {
		expect(indexLetters.join('')).toBe('ABCDEFGHIJKLMNOPQRSTUVWXYZ');
		expect(fileCards([])).toEqual(indexLetters.map((letter) => ({ letter, cards: [] })));
	});

	it('keeps the empty letters', () => {
		const groups = fileCards([card('arancini', 'Arancini'), card('pane', 'Pane')]);
		expect(groups.map((g) => g.letter)).toEqual(indexLetters);
		expect(groups.filter((g) => g.cards.length).map((g) => g.letter)).toEqual(['A', 'P']);
	});

	it('files by the index title, else by the title', () => {
		expect(
			filed([card('pasta-aglio-olio', 'Pasta aglio e olio', 'aglio e olio'), card('pane', 'Pane')])
		).toEqual({ A: ['pasta-aglio-olio'], P: ['pane'] });
	});

	it('sorts within a letter in Italian order, ignoring case and accents', () => {
		expect(
			filed([
				card('arancini', 'Arancini'),
				card('aglio', 'Pasta aglio e olio', 'aglio e olio'),
				card('acini', 'Àcini di pepe'),
				card('asparagi', 'Asparagi')
			])
		).toEqual({ A: ['acini', 'aglio', 'arancini', 'asparagi'] });
	});

	it('files an accented letter under its base letter', () => {
		expect(filed([card('eclair', 'Éclair al caffè')])).toEqual({ E: ['eclair'] });
	});

	it('orders equal keys by id', () => {
		const spaghetti = card('spaghetti-aglio-olio', 'Spaghetti aglio e olio', 'aglio e olio');
		const pasta = card('pasta-aglio-olio', 'Pasta aglio e olio', 'aglio e olio');
		expect(filed([spaghetti, pasta])).toEqual({ A: ['pasta-aglio-olio', 'spaghetti-aglio-olio'] });
		expect(byIndexKey(pasta, spaghetti)).toBeLessThan(0);
	});
});

describe('titleParts', () => {
	it('splits the index part out', () => {
		expect(titleParts('Pasta aglio e olio', 'aglio e olio')).toEqual({
			before: 'Pasta ',
			index: 'aglio e olio',
			after: ''
		});
	});

	it('makes the whole title the index part without index title', () => {
		expect(titleParts('Risotto alla milanese', null)).toEqual({
			before: '',
			index: 'Risotto alla milanese',
			after: ''
		});
	});

	it('splits an index part in the middle', () => {
		expect(titleParts('Torta di mele della nonna', 'mele')).toEqual({
			before: 'Torta di ',
			index: 'mele',
			after: ' della nonna'
		});
	});

	it('splits at the first exact occurrence', () => {
		expect(titleParts('Pane e pane', 'pane')).toEqual({
			before: 'Pane e ',
			index: 'pane',
			after: ''
		});
	});
});

describe('dividerPosition', () => {
	it('is 0 for A and 1 for Z', () => {
		expect(dividerPosition('A')).toBe(0);
		expect(dividerPosition('Z')).toBe(1);
	});

	it('is the index of the letter over 25', () => {
		expect(dividerPosition('N')).toBeCloseTo(13 / 25);
	});

	it('steps by the same amount from each letter to the next', () => {
		const positions = indexLetters.map(dividerPosition);
		positions.slice(1).forEach((p, i) => expect(p - positions[i]).toBeCloseTo(1 / 25));
	});

	it('is 0 for a character that is not in A–Z', () => {
		expect(['#', '', 'a'].map(dividerPosition)).toEqual([0, 0, 0]);
	});
});

it('gives each ingredient once, in order of first appearance', () => {
	expect(
		cardIngredients([
			{ id: 'aglio', name: 'Aglio' },
			{ id: 'pasta', name: 'Pasta' },
			{ id: 'aglio', name: 'Aglio' }
		])
	).toEqual([
		{ id: 'aglio', name: 'Aglio' },
		{ id: 'pasta', name: 'Pasta' }
	]);
});

it('opens the card named by the hash, if known', () => {
	const ids = ['pasta-aglio-olio', 'torta'];
	expect(['#torta', '#nope', '#', ''].map((hash) => openCardId(hash, ids))).toEqual([
		'torta',
		undefined,
		undefined,
		undefined
	]);
});
