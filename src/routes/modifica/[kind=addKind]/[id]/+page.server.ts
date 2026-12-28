import { redirect } from '@sveltejs/kit';
import { summaryId } from '../../../../lib/add-content/flow.ts';
import { requireCanEdit } from '../../../../lib/server/access/sign-in.ts';
import { editScreenPath } from '../../../../lib/urls.ts';

export const load = async ({ locals, parent }) => {
	requireCanEdit(locals);
	// The layout answers 404 for an unknown recipe, before the redirect.
	const { item } = await parent();
	redirect(307, editScreenPath('recipe', item.id, summaryId));
};
