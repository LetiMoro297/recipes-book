import { error, redirect } from '@sveltejs/kit';
import { requireOwner } from '../../../lib/server/access/sign-in.ts';
import { deleteRecipe } from '../../../lib/server/add-content/save.ts';
import { getRecipe, listIngredientCards } from '../../../lib/server/catalog.ts';
import { getDb } from '../../../lib/server/db/site.ts';
import { cardIndexPath } from '../../../lib/urls.ts';

export const actions = {
	// The page is open to everybody: the action guards itself.
	delete: async ({ locals, params }) => {
		requireOwner(locals);
		if (!(await deleteRecipe(getDb(), locals.user!.id, params.id))) error(404);
		redirect(303, cardIndexPath);
	}
};

export const load = async ({ params }) => {
	const db = getDb();
	const recipe = await getRecipe(db, params.id);
	if (!recipe) error(404);
	const ids = recipe.ingredients.map((i) => i.id);
	return { recipe, ingredients: await listIngredientCards(db, ids) };
};
