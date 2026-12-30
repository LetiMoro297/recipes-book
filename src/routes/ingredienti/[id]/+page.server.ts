import { error, redirect } from '@sveltejs/kit';
import { requireOwner } from '../../../lib/server/access/sign-in.ts';
import { deleteIngredient } from '../../../lib/server/add-content/save.ts';
import { getIngredient } from '../../../lib/server/catalog.ts';
import { getDb } from '../../../lib/server/db/site.ts';
import { ingredientsPath } from '../../../lib/urls.ts';

export const actions = {
	// The page is open to everybody: the action guards itself.
	delete: async ({ locals, params }) => {
		requireOwner(locals);
		if (!(await deleteIngredient(getDb(), locals.user!.id, params.id))) error(404);
		redirect(303, ingredientsPath);
	}
};

export const load = async ({ locals, params }) => {
	const ingredient = await getIngredient(getDb(), params.id);
	if (!ingredient) error(404);
	return { ingredient, canEdit: !!locals.user?.canEdit };
};
