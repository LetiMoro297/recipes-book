import { read } from '$app/server';
import { error } from '@sveltejs/kit';
import { getDb } from '../../../../lib/server/db/site.ts';
import { findPhoto, sectionOf } from '../../../../lib/server/photos.ts';
import type { RequestHandler } from './$types';

/** The photos in the repository when the site was built. */
const files = import.meta.glob<string>('/content/photos/{recipes,ingredients}/*.webp', {
	query: '?url',
	import: 'default',
	eager: true
});

export const GET: RequestHandler = async ({ params }) => {
	const asset = await findPhoto(getDb(), files, sectionOf(params.section)!, params.id);
	if (!asset) error(404);
	const photo = read(asset);
	photo.headers.set('Content-Type', 'image/webp');
	photo.headers.set('Cache-Control', 'no-cache');
	photo.headers.set('X-Content-Type-Options', 'nosniff');
	return photo;
};
