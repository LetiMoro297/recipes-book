import { error } from '@sveltejs/kit';
import { flowOf, screenById } from '../../../../../../lib/add-content/flow.ts';
import { addKindOf } from '../../../../../../lib/urls.ts';

/** Any number and any field of the list's entries is served; the browser's guard checks them against the draft. */
export const load = ({ params }) => {
	const kind = addKindOf(params.kind);
	const screen = kind && screenById(flowOf(kind), params.step);
	if (screen?.type !== 'list' || !screen.field.fields!.some((f) => f.key === params.field))
		error(404);
};
