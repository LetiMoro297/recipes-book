import { error } from '@sveltejs/kit';
import { hasEntryScreen } from '../../../../../../lib/add-content/flow.ts';
import { requireCanAdd } from '../../../../../../lib/server/access/sign-in.ts';
import { addKindOf } from '../../../../../../lib/urls.ts';

/**
 * Any number and any field of a list's entries, or of a new ingredient's, is served; the browser's guard checks them
 * against the draft.
 */
export const load = ({ locals, params }) => {
	requireCanAdd(locals);
	const kind = addKindOf(params.kind);
	if (!kind || !hasEntryScreen(kind, params.step, params.field)) error(404);
};
