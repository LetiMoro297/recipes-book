import { error, fail } from '@sveltejs/kit';
import { hasScreen, summaryId } from '../../../../lib/add-content/flow.ts';
import { addSuspendedError } from '../../../../lib/labels.ts';
import { requireCanAdd } from '../../../../lib/server/access/sign-in.ts';
import { addKindOf } from '../../../../lib/urls.ts';

export const load = ({ locals, params }) => {
	requireCanAdd(locals);
	const kind = addKindOf(params.kind);
	if (!kind || !hasScreen(kind, params.step)) error(404);
};

export const actions = {
	/** Saving is suspended: every request of who can add is refused, its body unread, so the draft stays in the browser. */
	save: ({ locals, params }) => {
		requireCanAdd(locals);
		if (!addKindOf(params.kind) || params.step !== summaryId) error(404);
		return fail(503, { errors: [{ message: addSuspendedError }] });
	}
};
