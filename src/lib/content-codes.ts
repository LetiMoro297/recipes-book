/** Fixed lists shared by the database schema, the import and the UI. */

export const costs = ['low', 'medium', 'high'] as const;
export const diets = ['vegan', 'vegetarian', 'none'] as const;
/** The 14 EU allergens. */
export const allergens = [
	'gluten',
	'crustaceans',
	'eggs',
	'fish',
	'peanuts',
	'soy',
	'milk',
	'nuts',
	'celery',
	'mustard',
	'sesame',
	'sulphites',
	'lupin',
	'molluscs'
] as const;

export type Cost = (typeof costs)[number];
export type Diet = (typeof diets)[number];
export type Allergen = (typeof allergens)[number];
