import { error, fail } from '@sveltejs/kit';
import { requireOwner } from '../../lib/server/access/sign-in.ts';
import { getDb } from '../../lib/server/db/site.ts';
import { isOrdered, moveEntry, readLists } from '../../lib/server/lists.ts';
import { listOf } from '../../lib/urls.ts';

export const load = async ({ locals }) => {
	requireOwner(locals);
	return { lists: await readLists(getDb()) };
};

export const actions = {
	move: async ({ locals, request }) => {
		requireOwner(locals);
		const form = await request.formData();
		const source = listOf(form.get('list'));
		const by = ({ up: -1, down: 1 } as const)[String(form.get('direction')) as 'up' | 'down'];
		if (!source || !isOrdered(source) || !by) return fail(400);
		if (!(await moveEntry(getDb(), source, String(form.get('id')), by))) error(404);
	}
};
