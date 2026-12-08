import { error } from '@sveltejs/kit';
import { defaultPhotosPath } from '../../../../lib/server/content/paths.ts';
import { getDb } from '../../../../lib/server/db/index.ts';
import { readPhoto, sectionOf } from '../../../../lib/server/photos.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params }) => {
	const photo = await readPhoto(
		getDb(),
		defaultPhotosPath(),
		sectionOf(params.section)!,
		params.id
	);
	if (!photo) error(404);
	return new Response(photo.bytes, {
		headers: {
			'Content-Type': photo.contentType,
			'Content-Length': String(photo.bytes.length),
			'Cache-Control': 'no-cache',
			'X-Content-Type-Options': 'nosniff'
		}
	});
};
