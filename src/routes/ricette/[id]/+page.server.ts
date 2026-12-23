import { error } from '@sveltejs/kit';
import { getRecipe, listIngredientCards } from '../../../lib/server/catalog.ts';
import { getDb } from '../../../lib/server/db/site.ts';

export const load = async ({ params }) => {
	const db = getDb();
	const recipe = await getRecipe(db, params.id);
	if (!recipe) error(404);
	const ids = recipe.ingredients.map((i) => i.id);
	return { recipe, ingredients: await listIngredientCards(db, ids) };
};
