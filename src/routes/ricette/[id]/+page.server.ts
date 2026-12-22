import { error } from '@sveltejs/kit';
import { getRecipe } from '../../../lib/server/catalog.ts';
import { getDb } from '../../../lib/server/db/site.ts';

export const load = async ({ params }) => {
	const recipe = await getRecipe(getDb(), params.id);
	if (!recipe) error(404);
	return { recipe };
};
