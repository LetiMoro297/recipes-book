import { error } from '@sveltejs/kit';
import { getIngredient } from '../../../lib/server/catalog.ts';
import { getDb } from '../../../lib/server/db/index.ts';

export const load = ({ params }) => {
	const ingredient = getIngredient(getDb(), params.id);
	if (!ingredient) error(404);
	return { ingredient };
};
