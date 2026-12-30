import { error } from '@sveltejs/kit';
import { hasEntryScreen } from '../../../../../../../lib/add-content/flow.ts';
import { requireCanEdit } from '../../../../../../../lib/server/access/sign-in.ts';
import { addKindOf } from '../../../../../../../lib/urls.ts';

/** As in adding, the browser's guard checks the entry against the draft. */
export const load = ({ locals, params }) => {
	requireCanEdit(locals);
	const kind = addKindOf(params.kind);
	if (!kind || !hasEntryScreen(kind, params.step, params.field)) error(404);
};
