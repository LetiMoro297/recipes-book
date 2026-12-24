import { error, redirect } from '@sveltejs/kit';
import { flowOf } from '../../../lib/add-content/flow.ts';
import { requireCanAdd } from '../../../lib/server/access/sign-in.ts';
import { addKindOf, addScreenPath } from '../../../lib/urls.ts';

export const load = ({ locals, params }) => {
	requireCanAdd(locals);
	const kind = addKindOf(params.kind);
	if (!kind) error(404);
	redirect(307, addScreenPath(kind, flowOf(kind).screens[0].id));
};
