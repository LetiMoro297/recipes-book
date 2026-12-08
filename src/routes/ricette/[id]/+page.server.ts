import { error } from '@sveltejs/kit';
import { getRecipe } from '../../../lib/server/catalog.ts';
import { getDb } from '../../../lib/server/db/index.ts';

export const load = ({ params }) => {
	const recipe = getRecipe(getDb(), params.id);
	if (!recipe) error(404);
	return { recipe };
};
