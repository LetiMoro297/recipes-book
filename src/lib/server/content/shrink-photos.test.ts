import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { tempDir } from '../db/temp-dir.ts';
import { heavyImage } from './test-support.ts';
import {
	maxBytes,
	overLimit,
	shrinkPhoto,
	shrinkPhotos,
	shrinkToFit,
	writePhotos
} from './shrink-photos.ts';

const solid = (width: number, height: number) =>
	sharp({ create: { width, height, channels: 3, background: '#c33' } });
const jpeg = (width: number, height: number) => solid(width, height).jpeg().toBuffer();
const shape = async (bytes: Buffer) => {
	const m = await sharp(bytes).metadata();
	return { format: m.format, width: m.width, height: m.height };
};
const metadataOf = async (bytes: Buffer) => {
	const m = await sharp(bytes).metadata();
	return { exif: m.exif, xmp: m.xmp, iptc: m.iptc, icc: m.icc, orientation: m.orientation };
};

describe('shrinkPhoto', () => {
	it('scales a large landscape JPEG to 1200 px and keeps the proportions', async () => {
		const { bytes } = await shrinkPhoto('lasagne.jpg', await jpeg(4000, 3000));
		expect(await shape(bytes!)).toEqual({ format: 'webp', width: 1200, height: 900 });
	});

	it('scales a portrait photo so that its longest side is 1200 px', async () => {
		const { bytes } = await shrinkPhoto('lasagne.jpg', await jpeg(3000, 4000));
		expect(await shape(bytes!)).toEqual({ format: 'webp', width: 900, height: 1200 });
	});

	it('applies the EXIF orientation and leaves no orientation behind', async () => {
		const rotated = await solid(4000, 3000)
			.withMetadata({ orientation: 6 })
			.jpeg()
			.toBuffer();
		const { bytes } = await shrinkPhoto('aglio.jpg', rotated);
		expect(await shape(bytes!)).toEqual({ format: 'webp', width: 900, height: 1200 });
		expect(await metadataOf(bytes!)).toEqual({
			exif: undefined,
			xmp: undefined,
			iptc: undefined,
			icc: undefined,
			orientation: undefined
		});
	});

	it('removes GPS, XMP and ICC metadata', async () => {
		const withMetadata = await solid(2000, 1500)
			.withExif({ IFD0: { Make: 'Phone' }, IFD3: { GPSLatitude: '45/1 28/1 0/1' } })
			.withXmp('<x:xmpmeta xmlns:x="adobe:ns:meta/"/>')
			.withIccProfile('p3')
			.jpeg()
			.toBuffer();
		expect((await metadataOf(withMetadata)).exif).toBeDefined();
		const { bytes } = await shrinkPhoto('lasagne.jpg', withMetadata);
		expect(await metadataOf(bytes!)).toMatchObject({ exif: undefined, xmp: undefined, icc: undefined });
	});

	it('does not enlarge a small PNG', async () => {
		const png = await solid(800, 600).png().toBuffer();
		const { bytes } = await shrinkPhoto('lasagne.png', png);
		expect(await shape(bytes!)).toEqual({ format: 'webp', width: 800, height: 600 });
	});

	it('encodes exactly as WebP quality 80 of the scaled picture', async () => {
		const input = await jpeg(4000, 3000);
		const reference = await sharp(input)
			.resize({ width: 1200, height: 1200, fit: 'inside', withoutEnlargement: true })
			.webp({ quality: 80 })
			.toBuffer();
		const { bytes } = await shrinkPhoto('lasagne.jpg', input);
		expect(bytes).toEqual(reference);
	});

	it('leaves a WebP already in the final form unchanged', async () => {
		const webp = await solid(1200, 800).webp().toBuffer();
		expect(await shrinkPhoto('lasagne.webp', webp)).toEqual({});
	});

	it('copies a WebP already in the final form when it is an inbox photo', async () => {
		const webp = await solid(1200, 800).webp().toBuffer();
		expect(await shrinkPhoto('lasagne.webp', webp, true)).toEqual({ bytes: webp });
	});

	it('re-encodes a WebP that has EXIF data', async () => {
		const withExif = await solid(800, 600)
			.withExif({ IFD0: { Make: 'Phone' } })
			.webp()
			.toBuffer();
		const { bytes } = await shrinkPhoto('lasagne.webp', withExif);
		expect(bytes).toBeDefined();
		expect(await metadataOf(bytes!)).toMatchObject({ exif: undefined });
	});

	it('re-encodes a JPEG that is named .webp: the stored format must be WebP', async () => {
		const misnamed = await jpeg(800, 600);
		expect((await shrinkPhoto('lasagne.webp', misnamed)).bytes).toBeDefined();
	});

	it('re-encodes an upper-case WEBP, so that it becomes lower case', async () => {
		const webp = await solid(800, 600).webp().toBuffer();
		expect((await shrinkPhoto('c.WEBP', webp)).bytes).toBeDefined();
	});

	it('reports an empty file as not a readable image', async () => {
		expect(await shrinkPhoto('aglio.png', Buffer.alloc(0))).toEqual({
			error: 'not a readable image'
		});
	});

	it('reports a text file named as an image as not a readable image', async () => {
		const text = Buffer.from('plain text, not a picture');
		expect(await shrinkPhoto('aglio.png', text)).toEqual({ error: 'not a readable image' });
	});

	it('reports a photo still too heavy after shrinking, with its size and the limit', async () => {
		const noise = await sharp({
			create: {
				width: 1200,
				height: 900,
				channels: 3,
				background: '#000',
				noise: { type: 'gaussian', mean: 128, sigma: 60 }
			}
		})
			.png()
			.toBuffer();
		const { error } = await shrinkPhoto('lasagne.png', noise);
		expect(error).toMatch(/^too heavy: \d+ bytes after shrinking, the limit is 400000 bytes$/);
	});
});

describe('shrinkToFit', () => {
	const noMetadata = {
		exif: undefined,
		xmp: undefined,
		iptc: undefined,
		icc: undefined,
		orientation: undefined
	};

	it('gives the bytes of the import for an ordinary photo, upright and with no metadata', async () => {
		const input = await solid(4000, 3000)
			.withExif({ IFD3: { GPSLatitude: '45/1 28/1 0/1' } })
			.withMetadata({ orientation: 6 })
			.jpeg()
			.toBuffer();
		const bytes = await shrinkToFit(input);
		expect(bytes).toEqual((await shrinkPhoto('lasagne.jpg', input)).bytes);
		expect(await shape(bytes!)).toEqual({ format: 'webp', width: 900, height: 1200 });
		expect(await metadataOf(bytes!)).toEqual(noMetadata);
	});

	it('makes a photo fit that the import refuses, keeping its proportions', async () => {
		const noise = await heavyImage();
		expect((await shrinkPhoto('lasagne.png', noise)).error).toContain('too heavy');
		const bytes = await shrinkToFit(noise);
		expect(bytes!.length).toBeLessThanOrEqual(maxBytes);
		const { format, width, height } = await shape(bytes!);
		expect(format).toBe('webp');
		expect(Math.abs(height! - (width! * 3) / 4)).toBeLessThanOrEqual(1);
		expect(await metadataOf(bytes!)).toEqual(noMetadata);
		// The import that follows leaves it alone.
		expect(await shrinkPhoto('lasagne.webp', bytes!)).toEqual({});
	});

	it('leaves a WebP already in the final form unchanged', async () => {
		const webp = await solid(1200, 800).webp().toBuffer();
		expect(await shrinkToFit(webp)).toBe(webp);
	});

	it('gives nothing for an empty, a text or a truncated file', async () => {
		const webp = (await shrinkToFit(await heavyImage()))!;
		for (const input of [
			Buffer.alloc(0),
			Buffer.from('plain text, not a picture'),
			webp.subarray(0, webp.length / 2)
		])
			expect(await shrinkToFit(input)).toBeUndefined();
	});
});

describe('the size limit', () => {
	it('accepts 400 000 bytes and refuses 400 001', () => {
		expect(maxBytes).toBe(400_000);
		expect(overLimit(400_000)).toBe(false);
		expect(overLimit(400_001)).toBe(true);
	});
});

describe('shrinkPhotos', () => {
	const folder = () => {
		const dir = join(tempDir(), 'recipes');
		mkdirSync(dir, { recursive: true });
		return dir;
	};

	it('plans the new names of JPG, jpeg and WEBP files and reads nothing else', async () => {
		const dir = folder();
		const files = { 'a.JPG': await jpeg(800, 600), 'b.jpeg': await jpeg(800, 600) };
		for (const [name, bytes] of Object.entries(files)) writeFileSync(join(dir, name), bytes);
		const webp = await solid(800, 600).webp().toBuffer();
		writeFileSync(join(dir, 'c.WEBP'), webp);
		const names = [
			['a.JPG', 'a.webp'],
			['b.jpeg', 'b.webp'],
			['c.WEBP', 'c.webp']
		];
		const toShrink = names.map(([from, to]) => ({
			path: join(dir, from),
			target: join(dir, to),
			inbox: false
		}));
		const { errors, photos } = await shrinkPhotos(toShrink);
		expect(errors).toEqual([]);
		expect(photos.map((p) => p.target)).toEqual(names.map(([, to]) => join(dir, to)));
		expect(readdirSync(dir).sort()).toEqual(['a.JPG', 'b.jpeg', 'c.WEBP']);
	});

	it('names the file of an error, with an empty file among the good ones', async () => {
		const dir = folder();
		writeFileSync(join(dir, 'aglio.png'), '');
		writeFileSync(join(dir, 'lasagne.jpg'), await jpeg(800, 600));
		const files = [
			{ path: join(dir, 'aglio.png'), target: join(dir, 'aglio.webp'), inbox: false },
			{ path: join(dir, 'lasagne.jpg'), target: join(dir, 'lasagne.webp'), inbox: false }
		];
		const { errors, photos } = await shrinkPhotos(files);
		expect(errors).toEqual([{ path: join(dir, 'aglio.png'), message: 'not a readable image' }]);
		expect(photos.map((p) => p.path)).toEqual([join(dir, 'lasagne.jpg')]);
	});
});

describe('writePhotos', () => {
	it('replaces the original by the shrunk file, also when they differ only in case', async () => {
		const dir = join(tempDir(), 'recipes');
		mkdirSync(dir, { recursive: true });
		const original = join(dir, 'c.WEBP');
		writeFileSync(original, Buffer.from('original'));
		const bytes = Buffer.from('shrunk');
		await writePhotos([{ path: original, target: join(dir, 'c.webp'), bytes, inbox: false }]);
		expect(readdirSync(dir)).toEqual(['c.webp']);
		expect(readFileSync(join(dir, 'c.webp'))).toEqual(bytes);
	});

	it('writes an inbox photo and keeps its original', async () => {
		const inbox = join(tempDir(), 'inbox');
		const photos = join(tempDir(), 'photos');
		mkdirSync(inbox, { recursive: true });
		mkdirSync(photos, { recursive: true });
		const original = join(inbox, 'lasagne.jpg');
		writeFileSync(original, Buffer.from('original'));
		const bytes = Buffer.from('shrunk');
		await writePhotos([
			{ path: original, target: join(photos, 'lasagne.webp'), bytes, inbox: true }
		]);
		expect(readFileSync(original, 'utf8')).toBe('original');
		expect(readdirSync(photos)).toEqual(['lasagne.webp']);
		expect(readFileSync(join(photos, 'lasagne.webp'))).toEqual(bytes);
	});
});
