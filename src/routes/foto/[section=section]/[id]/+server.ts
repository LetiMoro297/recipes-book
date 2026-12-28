import { error } from '@sveltejs/kit';
import { getDb } from '../../../../lib/server/db/site.ts';
import { findPhoto, isJpeg, sectionOf } from '../../../../lib/server/photos.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params }) => {
	const photo = await findPhoto(getDb(), sectionOf(params.section)!, params.id);
	if (!photo) error(404);
	const digest = await crypto.subtle.digest('SHA-256', photo);
	return new Response(photo, {
		headers: {
			'Content-Type': isJpeg(photo) ? 'image/jpeg' : 'image/webp',
			'Cache-Control': 'no-cache',
			// SvelteKit answers 304 to a request that names it.
			ETag: `"${new Uint8Array(digest).toBase64()}"`,
			'X-Content-Type-Options': 'nosniff'
		}
	});
};
