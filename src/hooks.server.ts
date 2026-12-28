import { json } from '@sveltejs/kit';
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
	// A 303 to a data request would be replaced by SvelteKit with this answer, without the headers below.
	const turnAway = () =>
		event.isDataRequest
			? json({ type: 'redirect', status: 303, location: signInPath })
			: new Response(null, { status: 303, headers: { Location: signInPath } });
	const response = event.locals.user || open ? await resolve(event) : turnAway();
	const revalidate = response.headers.get('Cache-Control')?.includes('no-cache');
	response.headers.set('Cache-Control', revalidate ? 'private, no-cache' : 'private, no-store');
	response.headers.set('Referrer-Policy', 'same-origin');
	// Pages already have SvelteKit's policy (`vite.config.ts`); every other answer still refuses frames.
	if (!response.headers.has('Content-Security-Policy'))
		response.headers.set('Content-Security-Policy', "frame-ancestors 'none'");
	return response;
};
