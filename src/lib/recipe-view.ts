import type { Diet } from './content-codes.ts';
import { byName } from './sort.ts';

export const minServings = 1;
export const maxServings = 99;

/** The diet of a recipe from the diets of its ingredients; `none` without any. */
export const recipeDiet = (diets: Diet[]): Diet =>
	diets.length && diets.every((d) => d === 'vegan')
		? 'vegan'
		: diets.length && diets.every((d) => d === 'vegan' || d === 'vegetarian')
			? 'vegetarian'
			: 'none';

/** "N min" below 60, "H h" or "H h M min" from 60. */
export const formatMinutes = (minutes: number) => {
	if (minutes < 60) return `${minutes} min`;
	const rest = minutes % 60;
	return `${Math.floor(minutes / 60)} h${rest ? ` ${rest} min` : ''}`;
};

/** Whole from 10, one decimal from 0,1, two decimals below (never under 0,01). Halves round up. */
export const roundQuantity = (value: number) =>
	value >= 10
		? Math.round(value)
		: value >= 0.1
			? Math.round(value * 10) / 10
			: Math.max(0.01, Math.round(value * 100) / 100);

/** A rounded quantity with the Italian decimal comma. */
export const formatQuantity = (rounded: number) => String(rounded).replace('.', ',');

export const scaleQuantity = (quantity: number, servings: number, recipeServings: number) =>
	(quantity * servings) / recipeServings;

/** The unit's name up to 1 (as displayed), its plural above 1 (when it has one). */
export const unitText = (unit: { name: string; plural: string | null }, rounded: number) =>
	rounded > 1 && unit.plural ? unit.plural : unit.name;

/** A scaled quantity rounded and written with its unit: the quantity alone without unit. */
export const formatAmount = (
	quantity: number,
	unit: { name: string; plural: string | null } | null
) => {
	const rounded = roundQuantity(quantity);
	return [formatQuantity(rounded), unit && unitText(unit, rounded)].filter(Boolean).join(' ');
};

export const digitsOnly = (text: string) => text.replace(/\D/g, '');

/** The servings of a field text when valid (1 to 99, leading zeros allowed), else `lastValid`. */
export const commitServings = (text: string, lastValid: number) => {
	const n = Number(text);
	return text !== '' && n >= minServings && n <= maxServings ? n : lastValid;
};

/** Maximal runs of consecutive items with the same `group` (case-sensitive); `start` is the index of the run's first item. */
export const groupRuns = <T extends { group: string | null }>(items: T[]) => {
	const runs: { group: string | null; start: number; items: T[] }[] = [];
	for (const [i, item] of items.entries()) {
		const last = runs.at(-1);
		if (last && last.group === item.group) last.items.push(item);
		else runs.push({ group: item.group, start: i, items: [item] });
	}
	return runs;
};

/** A copy of the lines in Italian name order (`byName`, stable); the input is not changed. */
export const sortedByName = <T extends { id: string; name: string }>(lines: T[]) =>
	[...lines].sort(byName);
