import { error } from '@sveltejs/kit';
import { hasEntryScreen } from '../../../../../../../lib/add-content/flow.ts';
import { requireCanEdit } from '../../../../../../../lib/server/access/sign-in.ts';

/** As in adding, the browser's guard checks the entry against the draft. */
export const load = ({ locals, params }) => {
	requireCanEdit(locals);
	if (!hasEntryScreen('recipe', params.step, params.field)) error(404);
};
