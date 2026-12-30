import { error, fail, redirect } from '@sveltejs/kit';
import { requireOwner } from '../../../../lib/server/access/sign-in.ts';
import { getDb } from '../../../../lib/server/db/site.ts';
import { deleteEntry, readEntry, renameEntry } from '../../../../lib/server/lists.ts';
import { listOf, listsPath } from '../../../../lib/urls.ts';

export const load = async ({ locals, params }) => {
	requireOwner(locals);
	const source = listOf(params.list)!;
	const found = await readEntry(getDb(), source, params.id);
	if (!found) error(404);
	return { source, ...found };
};

export const actions = {
	rename: async ({ locals, params, request }) => {
		requireOwner(locals);
		const form = await request.formData();
		const typed = {
			name: String(form.get('name') ?? ''),
			plural: String(form.get('plural') ?? '')
		};
		const source = listOf(params.list)!;
		const refusal = await renameEntry(getDb(), locals.user!.id, source, params.id, typed);
		if (refusal?.status === 404) error(404);
		if (refusal) return fail(400, { renameError: refusal.message, ...typed });
		redirect(303, listsPath);
	},
	delete: async ({ locals, params, request }) => {
		requireOwner(locals);
		const to = String((await request.formData()).get('replacement') ?? '');
		const source = listOf(params.list)!;
		const refusal = await deleteEntry(getDb(), locals.user!.id, source, params.id, to);
		if (refusal?.status === 404) error(404);
		if (refusal) return fail(400, { deleteError: refusal.message });
		redirect(303, listsPath);
	}
};
