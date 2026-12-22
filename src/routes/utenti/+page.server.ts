import { fail } from '@sveltejs/kit';
import { dateLabel, inviteRecipientError } from '../../lib/labels.ts';
import { createInvite, openInvites, revokeInvite } from '../../lib/server/access/invites.ts';
import { requireOwner } from '../../lib/server/access/sign-in.ts';
import { getDb } from '../../lib/server/db/site.ts';
import { invitePath } from '../../lib/urls.ts';

export const load = async ({ locals }) => {
	requireOwner(locals);
	const invites = await openInvites(getDb());
	return {
		invites: invites.map(({ id, recipient, expiresAt }) => ({
			id,
			recipient,
			expiry: dateLabel(expiresAt)
		}))
	};
};

export const actions = {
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
	}
};
