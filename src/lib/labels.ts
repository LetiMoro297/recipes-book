import type { Allergen, Cost, CountryCode, Diet } from './content-codes.ts';

/** The lowercase masculine or feminine label of a diet; `undefined` for `none`. */
export const dietLabel = (diet: Diet, gender: 'm' | 'f') =>
	({ vegan: ['vegano', 'vegana'], vegetarian: ['vegetariano', 'vegetariana'] })[
		diet as 'vegan' | 'vegetarian'
	]?.[gender === 'm' ? 0 : 1];

export const cardLinkLabel = 'Scheda ricetta';
export const recipeLinkLabel = 'Vai alla ricetta';
export const cardIndexTitle = 'Schedario';
export const openBoxLabel = 'Apri lo schedario';
export const menuLabel = 'Menu';
export const backLabel = 'Indietro';
export const closeMenuLabel = 'Chiudi il menu';
export const recipesLabel = 'Ricette';
export const ingredientsLabel = 'Ingredienti';
export const noIngredientsLabel = 'Nessun ingrediente.';
export const shoppingListLabel = 'Lista della spesa';
export const closeShoppingListLabel = 'Chiudi la lista della spesa';

export const costLabels: Record<Cost, string> = {
	low: 'Costo basso',
	medium: 'Costo medio',
	high: 'Costo alto'
};

export const allergenLabels: Record<Allergen, string> = {
	gluten: 'Glutine',
	crustaceans: 'Crostacei',
	eggs: 'Uova',
	fish: 'Pesce',
	peanuts: 'Arachidi',
	soy: 'Soia',
	milk: 'Latte',
	nuts: 'Frutta a guscio',
	celery: 'Sedano',
	mustard: 'Senape',
	sesame: 'Sesamo',
	sulphites: 'Anidride solforosa e solfiti',
	lupin: 'Lupini',
	molluscs: 'Molluschi'
};

export const monthNames = [
	'gennaio',
	'febbraio',
	'marzo',
	'aprile',
	'maggio',
	'giugno',
	'luglio',
	'agosto',
	'settembre',
	'ottobre',
	'novembre',
	'dicembre'
] as const;

/** The name of a month, by its number 1-12. */
export const monthName = (month: number) => monthNames[month - 1];

// Full ICU in Node and in current browsers; an unknown region shows its code.
const regions = new Intl.DisplayNames('it', { type: 'region', fallback: 'code' });

export const countryName = (code: CountryCode) => regions.of(code) ?? code;

/** The flag emoji: the two regional-indicator symbols of the letters of the code. */
export const countryFlag = (code: CountryCode) =>
	String.fromCodePoint(...[...code].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
