import { afterEach, expect, it } from 'vitest';
import { defaultContentPath, defaultPhotosPath } from './paths.ts';

const saved = {
	c: process.env.CONTENT_PATH,
	p: process.env.PHOTOS_PATH
};
afterEach(() => {
	for (const [key, value] of [
		['CONTENT_PATH', saved.c],
		['PHOTOS_PATH', saved.p]
	] as const) {
		if (value === undefined) delete process.env[key];
		else process.env[key] = value;
	}
});

it('defaults to the synthetic data of tests/fixtures/content', () => {
	delete process.env.CONTENT_PATH;
	delete process.env.PHOTOS_PATH;
	expect([defaultContentPath(), defaultPhotosPath()]).toEqual([
		'tests/fixtures/content',
		'tests/fixtures/content/photos'
	]);
});

it('takes the folders from CONTENT_PATH and PHOTOS_PATH', () => {
	process.env.CONTENT_PATH = '/somewhere/content';
	process.env.PHOTOS_PATH = 'elsewhere/photos';
	expect([defaultContentPath(), defaultPhotosPath()]).toEqual([
		'/somewhere/content',
		'elsewhere/photos'
	]);
});
