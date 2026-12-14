export type Section = 'recipes' | 'ingredients';

/** The Italian path word of each section (the English words are the content folders and tables). */
export const sections = { recipes: 'ricette', ingredients: 'ingredienti' } as const;

export const photoWord = 'foto';

// Ids contain only a-z, 0-9 and "-" (checked by the content import): no escaping needed.
export const recipePath = (id: string) => `/${sections.recipes}/${id}`;
export const ingredientPath = (id: string) => `/${sections.ingredients}/${id}`;

/** The URL of the photo of a recipe or ingredient row, or `undefined` when it has none. */
export const photoPath = (section: Section, item: { id: string; photo?: string | null }) =>
	item.photo ? `/${photoWord}/${sections[section]}/${item.id}` : undefined;

export const cardIndexPath = '/schedario';
export const cardPath = (id: string) => `${cardIndexPath}#${id}`;
export const ingredientsPath = `/${sections.ingredients}`;
