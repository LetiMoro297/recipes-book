import {
	allergens,
	costs,
	noAllergensValue,
	type Allergen,
	type AllergenAnswer,
	type Cost,
	type CountryCode
} from './content-codes.ts';
import { allergenLabels, monthName, noAllergensLabel, unstatedAllergensLabel } from './labels.ts';

const maxCountries = 3;

/** The countries to show (Italy first, the others as written, at most 3) and whether "e altri" follows. */
export const visibleOrigin = (codes: CountryCode[]) => {
	const ordered = codes.includes('IT')
		? ['IT' as const, ...codes.filter((c) => c !== 'IT')]
		: codes;
	return { codes: ordered.slice(0, maxCountries), more: ordered.length > maxCountries };
};

/** The 12 cells of the season strip, in calendar order; no months means all year, so all are in season. */
export const seasonCells = (months: number[]) =>
	Array.from({ length: 12 }, (_, i) => {
		const month = i + 1;
		const name = monthName(month);
		return {
			month,
			name,
			initial: name[0].toUpperCase(),
			inSeason: !months.length || months.includes(month)
		};
	});

/** 1, 2 or 3: how many euro signs are emphasised. */
export const costLevel = (cost: Cost) => costs.indexOf(cost) + 1;

/** The allergens in the order of the EU list. */
export const orderAllergens = (list: Allergen[]) =>
	[...list].sort((a, b) => allergens.indexOf(a) - allergens.indexOf(b));

/** What is known of an ingredient's allergens. Listed ones win over the declaration (the cautious side). */
export const allergenState = (i: { allergens: readonly unknown[]; noAllergens: boolean }) =>
	i.allergens.length ? 'listed' : i.noAllergens ? 'none' : 'unstated';

/** An answer of allergen codes, or `none` alone, as the ingredient stores it. */
export const splitAllergens = (answer: AllergenAnswer[] = []) => ({
	allergens: answer.filter((a) => a !== noAllergensValue),
	noAllergens: answer.includes(noAllergensValue)
});

/** The values of "Allergeni" of an ingredient: its allergens, or why there are none. */
export const allergenTexts = (i: { allergens: Allergen[]; noAllergens: boolean }) => {
	const state = allergenState(i);
	if (state === 'listed') return orderAllergens(i.allergens).map((a) => allergenLabels[a]);
	return [state === 'none' ? noAllergensLabel : unstatedAllergensLabel];
};
