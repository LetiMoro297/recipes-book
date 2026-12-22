import { error } from '@sveltejs/kit';
import { getRecipe, listIngredientCards } from '../../../lib/server/catalog.ts';
import { getDb } from '../../../lib/server/db/index.ts';

export const load = ({ params }) => {
	const db = getDb();
	const recipe = getRecipe(db, params.id);
	if (!recipe) error(404);
	const ids = recipe.ingredients.map((i) => i.id);
	return { recipe, ingredients: listIngredientCards(db, ids) };
};
