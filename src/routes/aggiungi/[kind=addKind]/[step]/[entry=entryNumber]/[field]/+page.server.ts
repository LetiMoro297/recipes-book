import { error } from '@sveltejs/kit';
import { createdFields } from '../../../../../../lib/add-content/created.ts';
import { flowOf, newIngredientsId, screenById } from '../../../../../../lib/add-content/flow.ts';
import { requireCanAdd } from '../../../../../../lib/server/access/sign-in.ts';
import { addKindOf } from '../../../../../../lib/urls.ts';

/**
 * Any number and any field of a list's entries, or of a new ingredient's, is served; the browser's guard checks them
 * against the draft.
 */
export const load = ({ locals, params }) => {
	requireCanAdd(locals);
	const kind = addKindOf(params.kind);
	const screen = kind && screenById(flowOf(kind), params.step);
	const fields =
		screen?.type === 'list'
			? screen.field.fields
			: kind === 'recipe' && params.step === newIngredientsId
				? createdFields
				: undefined;
	if (!fields?.some((f) => f.key === params.field)) error(404);
};
