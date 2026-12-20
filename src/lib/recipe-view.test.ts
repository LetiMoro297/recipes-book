import { describe, expect, it } from 'vitest';
import {
	commitServings,
	digitsOnly,
	formatAmount,
	formatMinutes,
	formatQuantity,
	groupRuns,
	recipeDiet,
	roundQuantity,
	scaleQuantity,
	sortedByName,
	unitText
} from './recipe-view.ts';

const spicchio = { name: 'spicchio', plural: 'spicchi' };
const cucchiaino = { name: 'cucchiaino', plural: 'cucchiaini' };
type Unit = { name: string; plural: string | null };
const grammi: Unit = { name: 'g', plural: null };
const shown = (value: number, unit: Unit | null) => {
	const rounded = roundQuantity(value);
	return [formatQuantity(rounded), unit && unitText(unit, rounded)].filter(Boolean).join(' ');
};

describe('recipeDiet', () => {
	it.each([
		['Vegan recipe', ['vegan', 'vegan'], 'vegan'],
		['Same ingredient on two lines', ['vegan', 'vegan', 'vegan'], 'vegan'],
		['Vegetarian recipe', ['vegan', 'vegetarian', 'vegan'], 'vegetarian'],
		['Other recipe', ['vegan', 'vegetarian', 'none'], 'none']
	] as const)('%s', (_, diets, expected) => {
		expect(recipeDiet([...diets])).toBe(expected);
	});
});

it('writes minutes', () => {
	expect([0, 5, 59, 60, 90, 120, 135].map(formatMinutes)).toEqual([
		'0 min',
		'5 min',
		'59 min',
		'1 h',
		'1 h 30 min',
		'2 h',
		'2 h 15 min'
	]);
});

it('formats quantities', () => {
	expect([500, 12.5, 9.96, 1.5, 2.04, 0.25, 0.05, 0.004].map((q) => shown(q, null))).toEqual([
		'500',
		'13',
		'10',
		'1,5',
		'2',
		'0,3',
		'0,05',
		'0,01'
	]);
});

describe('unit text', () => {
	it('uses the plural above 1 only', () => {
		expect([1, 0.5, 1.5, 2, 6].map((q) => shown(q, spicchio))).toEqual([
			'1 spicchio',
			'0,5 spicchio',
			'1,5 spicchi',
			'2 spicchi',
			'6 spicchi'
		]);
		expect([1, 500].map((q) => shown(q, grammi))).toEqual(['1 g', '500 g']);
	});

	it('follows the displayed quantity', () => {
		expect(shown(1.04, spicchio)).toBe('1 spicchio');
	});

	it('formats an amount with its unit, or alone without one', () => {
		expect([
			formatAmount(6, spicchio),
			formatAmount(1.04, spicchio),
			formatAmount(500, grammi),
			formatAmount(2, null)
		]).toEqual(['6 spicchi', '1 spicchio', '500 g', '2']);
	});
});

it('rescales the lines', () => {
	const lines = [
		[500, grammi],
		[6, spicchio],
		[1, spicchio],
		[0.5, cucchiaino]
	] as const;
	const at = (servings: number) =>
		lines.map(([q, unit]) => shown(scaleQuantity(q, servings, 4), unit));
	expect(at(4)).toEqual(['500 g', '6 spicchi', '1 spicchio', '0,5 cucchiaino']);
	expect(at(2)).toEqual(['250 g', '3 spicchi', '0,5 spicchio', '0,3 cucchiaino']);
	expect(at(8)).toEqual(['1000 g', '12 spicchi', '2 spicchi', '1 cucchiaino']);
	expect(at(6)).toEqual(['750 g', '9 spicchi', '1,5 spicchi', '0,8 cucchiaino']);
});

it('commits valid servings and reverts the others', () => {
	expect(['6', '99', '1', '', '0', '100', '007'].map((t) => commitServings(t, 4))).toEqual([
		6, 99, 1, 4, 4, 4, 7
	]);
});

it('keeps digits only', () => {
	expect(digitsOnly('1a2-3')).toBe('123');
});

describe('groupRuns', () => {
	const of = (...groups: (string | null)[]) => groups.map((group, i) => ({ group, i }));

	it('gives one run without groups', () => {
		expect(groupRuns(of(null, null))).toEqual([{ group: null, start: 0, items: of(null, null) }]);
	});

	it('splits A A B A into three runs with their start', () => {
		const items = of('A', 'A', 'B', 'A');
		expect(groupRuns(items)).toEqual([
			{ group: 'A', start: 0, items: items.slice(0, 2) },
			{ group: 'B', start: 2, items: items.slice(2, 3) },
			{ group: 'A', start: 3, items: items.slice(3) }
		]);
	});

	it('is case-sensitive', () => {
		expect(groupRuns(of('Impasto', 'impasto')).map((r) => r.group)).toEqual(['Impasto', 'impasto']);
	});
});

describe('sortedByName', () => {
	const named = (...names: string[]) => names.map((name) => ({ id: name.toLowerCase(), name }));

	it('ignores case and accents', () => {
		const lines = named('Zucca', 'banana', 'Àcini', 'Aglio');
		expect(sortedByName(lines).map((l) => l.name)).toEqual(['Àcini', 'Aglio', 'banana', 'Zucca']);
	});

	it('keeps the same ingredient twice in the order written', () => {
		const lines = [
			{ id: 'uova', name: 'Uova', quantity: 2 },
			{ id: 'aglio', name: 'Aglio', quantity: 1 },
			{ id: 'uova', name: 'Uova', quantity: 3 }
		];
		expect(sortedByName(lines).map((l) => l.quantity)).toEqual([1, 2, 3]);
	});

	it('returns a sorted copy and leaves the input as it was', () => {
		const lines = named('zucchero', 'Àcini', 'burro');
		const copy = [...lines];
		expect(sortedByName(lines).map((l) => l.name)).toEqual(['Àcini', 'burro', 'zucchero']);
		expect(lines).toEqual(copy);
	});
});
