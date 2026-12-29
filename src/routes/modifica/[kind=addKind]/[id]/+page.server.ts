import { redirect } from '@sveltejs/kit';
import { summaryId } from '../../../../lib/add-content/flow.ts';
import { requireCanEdit } from '../../../../lib/server/access/sign-in.ts';
import { editScreenPath } from '../../../../lib/urls.ts';

export const load = async ({ locals, parent }) => {
	requireCanEdit(locals);
	// The layout answers 404 for an unknown item, before the redirect.
	const { kind, item } = await parent();
	redirect(307, editScreenPath(kind, item.id, summaryId));
};
