import { error } from '@sveltejs/kit';
import { readChoices } from '../../../../lib/server/add-content/choices.ts';
import { readRecipeToEdit } from '../../../../lib/server/add-content/stored.ts';
import { requireCanEdit } from '../../../../lib/server/access/sign-in.ts';
import { getDb } from '../../../../lib/server/db/site.ts';
import { addKindOf } from '../../../../lib/urls.ts';

/** The item to edit and the options of every screen: the only database reads of the flow. */
export const load = async ({ locals, params }) => {
	requireCanEdit(locals);
	if (addKindOf(params.kind) !== 'recipe') error(404);
	const db = getDb();
	const [choices, item] = await Promise.all([readChoices(db), readRecipeToEdit(db, params.id)]);
	if (!item) error(404);
	return { choices, item };
};
