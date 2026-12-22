import { statSync } from 'node:fs';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, extname, join } from 'node:path';
import sharp, { type Metadata } from 'sharp';
import type { ContentError } from './errors.ts';
import type { PhotoFile } from './types.ts';

/** The form every photo takes in the import (see the `content-import` spec). */
export const maxSide = 1200;
export const quality = 80;
export const maxBytes = 400_000;

export const overLimit = (size: number) => size > maxBytes;

export type ShrunkPhoto = PhotoFile & { bytes: Buffer };

/** Already in its final form: a WebP named `.webp`, with no metadata, at most 1200 px a side and 400 000 bytes. */
const isFinal = (name: string, m: Metadata, size: number) =>
	extname(name) === '.webp' &&
	m.format === 'webp' &&
	Math.max(m.width ?? 0, m.height ?? 0) <= maxSide &&
	!(m.exif || m.xmp || m.iptc || m.icc || m.orientation) &&
	!overLimit(size);

/** The picture upright, inside a square of `side` px (never enlarged), as WebP of the given quality, no metadata. */
const encode = (input: Buffer, side: number, quality: number) =>
	sharp(input)
		.rotate()
		.resize({ width: side, height: side, fit: 'inside', withoutEnlargement: true })
		.webp({ quality })
		.toBuffer();

/**
 * The new bytes of a photo, or the error it has. None when it is already in its final form, except for an inbox
 * photo (`inbox`), which is copied unchanged.
 */
export async function shrinkPhoto(
	name: string,
	input: Buffer,
	inbox = false
): Promise<{ bytes?: Buffer; error?: string }> {
	try {
		// sharp throws on an empty buffer when it is created, hence the try around both steps.
		if (isFinal(name, await sharp(input).metadata(), input.length)) {
			return inbox ? { bytes: input } : {};
		}
		const bytes = await encode(input, maxSide, quality);
		if (overLimit(bytes.length)) {
			return { error: `too heavy: ${bytes.length} bytes after shrinking, the limit is ${maxBytes} bytes` };
		}
		return { bytes };
	} catch {
		return { error: 'not a readable image' };
	}
}

/** The encodings tried on an upload, `[side, quality]`: the import's, then less quality, then smaller sides. */
const fitSteps = [
	[maxSide, quality],
	[maxSide, 70],
	[maxSide, 60],
	[maxSide, 50],
	[maxSide, 40],
	[1000, 40],
	[800, 40],
	[600, 40],
	[400, 40]
] as const;

/**
 * The bytes of an uploaded photo in the import's final form, shrunk further than the import does until they are
 * within the size limit; `undefined` when it is not a readable image.
 */
export async function shrinkToFit(input: Buffer): Promise<Buffer | undefined> {
	try {
		if (isFinal('upload.webp', await sharp(input).metadata(), input.length)) {
			// Kept as it is, but decoded once: the metadata of a truncated file can still be read.
			await sharp(input).stats();
			return input;
		}
		for (const [side, quality] of fitSteps) {
			const bytes = await encode(input, side, quality);
			if (!overLimit(bytes.length)) return bytes;
		}
	} catch {
		// Not a readable image.
	}
	return undefined;
}

/** Shrinks the photo files without writing anything: the photos to write, and the errors. */
export async function shrinkPhotos(files: PhotoFile[]) {
	const errors: ContentError[] = [];
	const photos: ShrunkPhoto[] = [];
	for (const file of files) {
		let result: Awaited<ReturnType<typeof shrinkPhoto>>;
		try {
			result = await shrinkPhoto(basename(file.path), await readFile(file.path), file.inbox);
		} catch {
			result = { error: 'cannot be read' };
		}
		if (result.error) errors.push({ path: file.path, message: result.error });
		else if (result.bytes) photos.push({ ...file, bytes: result.bytes });
	}
	return { errors, photos };
}

/** An inbox photo is up to date when its target exists and is not older than it: it needs no work. */
export function isUpToDate({ path, target }: PhotoFile) {
	try {
		return statSync(target).mtimeMs >= statSync(path).mtimeMs;
	} catch {
		return false;
	}
}

/**
 * Writes the shrunk photos: each new file first, under a hidden temporary name; then the originals in the photos
 * folder are deleted (the inbox originals never are); then the new files take their names. Deleting before
 * renaming keeps a name that differs only in case (`c.WEBP` and `c.webp` on macOS) from deleting the new file.
 */
export async function writePhotos(photos: ShrunkPhoto[]) {
	const temps = photos.map((p) => join(dirname(p.target), `.${basename(p.target)}.tmp`));
	await Promise.all(photos.map((p) => mkdir(dirname(p.target), { recursive: true })));
	await Promise.all(photos.map((p, i) => writeFile(temps[i], p.bytes)));
	await Promise.all(photos.filter((p) => !p.inbox).map((p) => rm(p.path)));
	await Promise.all(photos.map((p, i) => rename(temps[i], p.target)));
}
