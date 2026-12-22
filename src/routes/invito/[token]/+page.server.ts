import { redirect } from '@sveltejs/kit';
import { accessConfig } from '../../../lib/server/access/config.ts';
import { isValidInvite } from '../../../lib/server/access/invites.ts';
import { startSignIn } from '../../../lib/server/access/sign-in.ts';
import { getDb } from '../../../lib/server/db/site.ts';

export const load = async ({ locals, params }) => {
	if (locals.user) redirect(303, '/');
	return { valid: await isValidInvite(getDb(), params.token), configured: !!accessConfig() };
};

// An invite no longer valid is refused on the return from Google: a registered user can still sign in.
export const actions = { default: (event) => startSignIn(event, event.params.token) };
