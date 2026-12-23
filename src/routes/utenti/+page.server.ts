import { fail } from '@sveltejs/kit';
import type { Actions } from './$types';
import { levels } from '../../lib/content-codes.ts';
import { dateLabel, inviteRecipientError } from '../../lib/labels.ts';
import { createInvite, openInvites, revokeInvite } from '../../lib/server/access/invites.ts';
import { requireOwner } from '../../lib/server/access/sign-in.ts';
import {
	blockUser,
	listedUsers,
	setLevel,
	unblockUser,
	userRows
} from '../../lib/server/access/users.ts';
import type { Db } from '../../lib/server/db/index.ts';
import { getDb } from '../../lib/server/db/site.ts';
import { invitePath } from '../../lib/urls.ts';

/** An action on one user of the list, named by the hidden `id` of its form. */
async function onUser(
	{ locals, request }: { locals: App.Locals; request: Request },
	run: (db: Db, by: number, id: number, form: FormData) => Promise<boolean> | undefined
) {
	requireOwner(locals);
	const form = await request.formData();
	const id = Number(form.get('id'));
	// An id no user can have changes nothing, like one that no user has.
	const done = run(getDb(), locals.user!.id, Number.isInteger(id) ? id : 0, form);
	if (!done || !(await done)) return fail(400);
}

export const load = async ({ locals }) => {
	requireOwner(locals);
	const db = getDb();
	const [users, invites] = await db.batch([userRows(db), openInvites(db)]);
	return {
		users: listedUsers(users),
		invites: invites.map(({ id, recipient, expiresAt }) => ({
			id,
			recipient,
			expiry: dateLabel(expiresAt)
		}))
	};
};

export const actions: Actions = {
	create: async ({ locals, request, url }) => {
		requireOwner(locals);
		const recipient = String((await request.formData()).get('recipient') ?? '').trim();
		if (!recipient || [...recipient].length > 60)
			return fail(400, { error: inviteRecipientError, recipient });
		const token = await createInvite(getDb(), recipient);
		return { link: url.origin + invitePath(token), recipient };
	},
	revoke: async ({ locals, request }) => {
		requireOwner(locals);
		const id = Number((await request.formData()).get('id'));
		if (Number.isInteger(id)) await revokeInvite(getDb(), id);
	},
	level: (event) =>
		onUser(event, (db, by, id, form) => {
			const level = levels.find((value) => value === form.get('level'));
			return level && setLevel(db, by, id, level);
		}),
	block: (event) => onUser(event, blockUser),
	unblock: (event) => onUser(event, unblockUser)
};
