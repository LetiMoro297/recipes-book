import sharp from 'sharp';
import { expect, it } from 'vitest';
import { image } from '../content/test-support.ts';
import type { NewFile } from './check.ts';
import { readPhotos } from './photos.ts';

const file = (kind: NewFile['kind'], id: string): NewFile => ({ kind, id, path: '', text: '' });
const files = [file('ingredient', 'peperoncino'), file('recipe', 'torta')];
const pending = [{ id: 'peperoncino', name: 'Peperoncino' }];
const upload = (bytes: Buffer | string, name = 'a.png') =>
	new File([typeof bytes === 'string' ? bytes : new Uint8Array(bytes)], name);
const read = (entries: Record<string, File | string>) => {
	const form = new FormData();
	for (const [name, value] of Object.entries(entries)) form.set(name, value);
	return readPhotos(form, 'recipe', files, pending);
};
const unreadable = (label: string) => ({
	message: `${label}: il file non è leggibile. Scegli un'immagine JPEG, PNG o WebP.`
});

it('shrinks the photos of the items, whatever their names, and ignores the others', async () => {
	const result = await read({
		photo: upload(await image('jpeg', 2400, 1800), 'IMG.HEIC'),
		'photo:peperoncino': upload(await image('webp')),
		'photo:pomodoro': upload('not a picture')
	});
	if (!result.ok) throw new Error('refused');
	expect(result.photos.map(({ kind, id }) => [kind, id])).toEqual([
		['recipe', 'torta'],
		['ingredient', 'peperoncino']
	]);
	expect(await sharp(result.photos[0].bytes).metadata()).toMatchObject({
		format: 'webp',
		width: 1200,
		height: 900
	});
});

it('gives the photo of an ingredient added alone', async () => {
	const form = new FormData();
	form.set('photo', upload(await image()));
	expect(await readPhotos(form, 'ingredient', [file('ingredient', 'zenzero')])).toMatchObject({
		ok: true,
		photos: [{ kind: 'ingredient', id: 'zenzero' }]
	});
});

it('takes a missing or unselected photo as none', async () => {
	expect(await read({})).toEqual({ ok: true, photos: [] });
	expect(await read({ photo: upload('', '') })).toEqual({ ok: true, photos: [] });
});

it('refuses what is not a readable JPEG, PNG or WebP', async () => {
	const jpeg = await image('jpeg');
	const gif = await sharp(await image())
		.gif()
		.toBuffer();
	const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"><rect/></svg>';
	for (const value of [
		upload(''),
		upload('text', 'a.jpg'),
		upload(gif),
		upload(svg),
		upload(jpeg.subarray(0, 200)),
		'a.jpg'
	])
		expect(await read({ photo: value })).toEqual({
			ok: false,
			errors: [unreadable('Foto della ricetta')]
		});
});

it('reports all the errors together', async () => {
	expect(await read({ photo: upload('x'), 'photo:peperoncino': upload('y') })).toEqual({
		ok: false,
		errors: [unreadable('Foto della ricetta'), unreadable('Foto di "Peperoncino"')]
	});
});
