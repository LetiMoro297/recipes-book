import { error } from '@sveltejs/kit';
import { getDb } from '../../../../lib/server/db/site.ts';
import { findPhoto, isJpeg, sectionOf } from '../../../../lib/server/photos.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params }) => {
	const photo = await findPhoto(getDb(), sectionOf(params.section)!, params.id);
	if (!photo) error(404);
	return new Response(photo, {
		headers: {
			'Content-Type': isJpeg(photo) ? 'image/jpeg' : 'image/webp',
			'Cache-Control': 'no-cache',
			'X-Content-Type-Options': 'nosniff'
		}
	});
};
