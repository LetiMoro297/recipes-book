import { describe, expect, it } from 'vitest';
import {
	commitServings,
	digitsOnly,
	formatMinutes,
	formatQuantity,
	recipeDiet,
	roundQuantity,
	scaleQuantity,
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
