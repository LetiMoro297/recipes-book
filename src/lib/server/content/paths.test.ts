import { afterEach, expect, it } from 'vitest';
import { defaultContentPath, defaultPhotosInboxPath, defaultPhotosPath } from './paths.ts';

const saved = {
	c: process.env.CONTENT_PATH,
	p: process.env.PHOTOS_PATH,
	i: process.env.PHOTOS_INBOX_PATH
};
afterEach(() => {
	for (const [key, value] of [
		['CONTENT_PATH', saved.c],
		['PHOTOS_PATH', saved.p],
		['PHOTOS_INBOX_PATH', saved.i]
	] as const) {
		if (value === undefined) delete process.env[key];
		else process.env[key] = value;
	}
});

it('defaults to content, content/photos and data/photos', () => {
	delete process.env.CONTENT_PATH;
	delete process.env.PHOTOS_PATH;
	delete process.env.PHOTOS_INBOX_PATH;
	expect([defaultContentPath(), defaultPhotosPath(), defaultPhotosInboxPath()]).toEqual([
		'content',
		'content/photos',
		'data/photos'
	]);
});

it('takes the folders from CONTENT_PATH, PHOTOS_PATH and PHOTOS_INBOX_PATH', () => {
	process.env.CONTENT_PATH = '/somewhere/content';
	process.env.PHOTOS_PATH = 'elsewhere/photos';
	process.env.PHOTOS_INBOX_PATH = '/somewhere/inbox';
	expect([defaultContentPath(), defaultPhotosPath(), defaultPhotosInboxPath()]).toEqual([
		'/somewhere/content',
		'elsewhere/photos',
		'/somewhere/inbox'
	]);
});
