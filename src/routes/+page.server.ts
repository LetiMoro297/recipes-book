import { listIngredients, listRecipes } from '../lib/server/catalog.ts';
import { getDb } from '../lib/server/db/index.ts';

export const load = () => {
	const db = getDb();
	return { recipes: listRecipes(db), ingredients: listIngredients(db) };
};
