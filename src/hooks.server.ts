import type { Handle } from '@sveltejs/kit/hooks';
import { readSession } from './lib/server/access/session.ts';
import { getDb } from './lib/server/db/site.ts';
import { signInPath } from './lib/urls.ts';

/** The only routes open to visitors, by route id: every other one is closed, also those added later. */
const openRoutes = ['/accesso', '/accesso/google', '/invito/[token]'];

export const handle: Handle = async ({ event, resolve }) => {
	event.locals.user = await readSession(getDb(), event.cookies);
	const open = event.route.id !== null && openRoutes.includes(event.route.id);
	// Not `redirect()`: to a save sent by script it would look like a successful one, which discards the draft.
	const response =
		event.locals.user || open
			? await resolve(event)
			: new Response(null, { status: 303, headers: { Location: signInPath } });
	const revalidate = response.headers.get('Cache-Control')?.includes('no-cache');
	response.headers.set('Cache-Control', revalidate ? 'private, no-cache' : 'private, no-store');
	return response;
};
