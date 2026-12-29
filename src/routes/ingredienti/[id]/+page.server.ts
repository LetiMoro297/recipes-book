import { error } from '@sveltejs/kit';
import { getIngredient } from '../../../lib/server/catalog.ts';
import { getDb } from '../../../lib/server/db/site.ts';

export const load = async ({ locals, params }) => {
	const ingredient = await getIngredient(getDb(), params.id);
	if (!ingredient) error(404);
	return { ingredient, canEdit: !!locals.user?.canEdit };
};
